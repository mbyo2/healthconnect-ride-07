-- NHIMA claims — diagnosis auto-pull from the visit record (2026-12-03)
--
-- Follow-up to 20261202_nhima_claims_path.sql. That build left one manual
-- step: billing staff hand-typed ICD-10 codes because bills carry service
-- codes, not diagnoses.
--
-- Live-schema survey before writing this (2026-12-02, information_schema
-- on tthzcijscedgxjfnfnky): there is NO ICD-10 coded diagnosis stored
-- anywhere in the live schema — no icd column, no clinical-coding table,
-- no code lookup table. Diagnoses exist only as FREE TEXT:
--   * hospital_admissions.diagnosis — and hospital_billing.admission_id
--     links a bill straight to its admission;
--   * patient_conditions.condition_name — the patient's problem list
--     (statuses 'active' / 'chronic' / 'resolved'), patient-linked only;
--   * referrals.diagnosis — not linked to bills, not used here.
--
-- So this migration does the honest version of "auto-pull": when a claim
-- is prepared, the diagnosis TEXT from the visit record is pulled onto
-- the claim as supporting information, with its provenance recorded, so
-- the biller sees what the clinician recorded right next to the code
-- entry. It does NOT invent ICD-10 codes from free text — mapping text
-- to codes automatically would fabricate clinical coding. Codes stay
-- staff-entered via set_claim_diagnosis_codes (the fallback that already
-- existed), and staff can correct the pulled text via
-- set_claim_diagnosis_text. Auto-pull never overwrites text that is
-- already on the claim.
--
-- Additive only: one new helper, one CREATE OR REPLACE of
-- prepare_insurance_claim (same signature, same behaviour plus the
-- pull), one new RPC, two new columns. The 20261202 migration is not
-- edited.

-- 1. Supporting-diagnosis columns on the claim ----------------------------
ALTER TABLE public.insurance_claims
  ADD COLUMN IF NOT EXISTS diagnosis_text text,
  ADD COLUMN IF NOT EXISTS diagnosis_source text;

COMMENT ON COLUMN public.insurance_claims.diagnosis_text IS 'Diagnosis as recorded in the visit record (free text, NOT an ICD-10 code). Auto-pulled by prepare_insurance_claim; staff-editable via set_claim_diagnosis_text.';
COMMENT ON COLUMN public.insurance_claims.diagnosis_source IS 'Where diagnosis_text came from: admission | problem list | admission + problem list | staff entry.';

-- 2. Helper: pull the recorded diagnosis for a bill -------------------------
-- Returns {diagnosis_text, diagnosis_source} or NULLs when the record
-- holds no diagnosis for this bill. Internal to the claim RPCs.
CREATE OR REPLACE FUNCTION public.claim_diagnosis_from_record(
  p_billing_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_bill public.hospital_billing%ROWTYPE;
  v_admission_text text;
  v_problem_text text;
  v_text text;
  v_source text;
BEGIN
  SELECT * INTO v_bill FROM public.hospital_billing WHERE id = p_billing_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('diagnosis_text', NULL, 'diagnosis_source', NULL);
  END IF;

  -- The admission this bill belongs to carries the clinician's diagnosis.
  IF v_bill.admission_id IS NOT NULL THEN
    SELECT NULLIF(btrim(a.diagnosis), '')
    INTO v_admission_text
    FROM public.hospital_admissions a
    WHERE a.id = v_bill.admission_id;
  END IF;

  -- The patient's active problem list is the other recorded source.
  SELECT string_agg(pc.condition_name, '; ' ORDER BY pc.diagnosis_date DESC NULLS LAST, pc.created_at DESC)
  INTO v_problem_text
  FROM public.patient_conditions pc
  WHERE pc.patient_id = v_bill.patient_id
    AND pc.status IN ('active', 'chronic')
    AND NULLIF(btrim(pc.condition_name), '') IS NOT NULL;

  IF v_admission_text IS NOT NULL AND v_problem_text IS NOT NULL THEN
    v_text := v_admission_text || ' | Problem list: ' || v_problem_text;
    v_source := 'admission + problem list';
  ELSIF v_admission_text IS NOT NULL THEN
    v_text := v_admission_text;
    v_source := 'admission';
  ELSIF v_problem_text IS NOT NULL THEN
    v_text := v_problem_text;
    v_source := 'problem list';
  END IF;

  RETURN jsonb_build_object('diagnosis_text', v_text, 'diagnosis_source', v_source);
END;
$function$;

-- Internal helper: not callable from the API at all.
REVOKE EXECUTE ON FUNCTION public.claim_diagnosis_from_record(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.claim_diagnosis_from_record(uuid) FROM authenticated;

-- 3. prepare_insurance_claim — same contract, plus the auto-pull ----------
-- Identical to the 20261202 version except: after the claim row is
-- resolved, if it has no diagnosis_text yet, the recorded diagnosis is
-- pulled from the visit record (see header) and an audit event is
-- written. The pull never overwrites existing text, so re-preparing a
-- claim a biller already corrected is safe, and re-preparing an older
-- claim backfills it.
CREATE OR REPLACE FUNCTION public.prepare_insurance_claim(
  p_billing_id uuid,
  p_claim_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_bill public.hospital_billing%ROWTYPE;
  v_claim public.insurance_claims%ROWTYPE;
  v_other_claim_number text;
  v_patient record;
  v_item jsonb;
  v_idx integer;
  v_line_total numeric;
  v_claimed numeric;
  v_running numeric := 0;
  v_count integer := 0;
  v_total_lines integer;
  v_from_status text;
  v_diag jsonb;
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to prepare a claim.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_bill FROM public.hospital_billing WHERE id = p_billing_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That bill could not be found.';
  END IF;

  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(v_bill.hospital_id)
     AND NOT public.is_institution_staff(v_bill.hospital_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can prepare its claims.' USING ERRCODE = '42501';
  END IF;

  IF COALESCE(v_bill.insurer_portion, 0) <= 0 THEN
    RAISE EXCEPTION 'This bill has no insurer share — the patient paid in full, so there is nothing to claim.';
  END IF;
  IF v_bill.items IS NULL OR jsonb_array_length(v_bill.items) = 0 THEN
    RAISE EXCEPTION 'This bill has no charges on it yet, so there is nothing to claim.';
  END IF;
  IF COALESCE(v_bill.total_amount, 0) <= 0 THEN
    RAISE EXCEPTION 'This bill totals zero, so there is nothing to claim.';
  END IF;

  -- Which claim are we preparing?
  IF p_claim_id IS NOT NULL THEN
    SELECT * INTO v_claim FROM public.insurance_claims
    WHERE id = p_claim_id AND hospital_billing_id = p_billing_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'That claim does not belong to this bill.';
    END IF;
  ELSE
    SELECT * INTO v_claim FROM public.insurance_claims
    WHERE hospital_billing_id = p_billing_id
    ORDER BY created_at
    LIMIT 1;
  END IF;

  IF NOT FOUND THEN
    SELECT first_name, last_name INTO v_patient FROM public.profiles WHERE id = v_bill.patient_id;
    INSERT INTO public.insurance_claims (
      institution_id, hospital_billing_id, patient_id, patient_name,
      insurance_provider, policy_number, member_number, payer_code,
      claim_amount, claimed_amount, claim_number, claim_type,
      service_date, status, created_by
    ) VALUES (
      v_bill.hospital_id, v_bill.id, v_bill.patient_id,
      COALESCE(NULLIF(btrim(COALESCE(v_patient.first_name, '') || ' ' || COALESCE(v_patient.last_name, '')), ''), 'Patient'),
      v_bill.insurance_provider, v_bill.insurance_policy_number,
      v_bill.insurance_policy_number, upper(v_bill.insurance_provider),
      v_bill.insurer_portion, v_bill.insurer_portion,
      'CLM-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
      'submission',
      v_bill.created_at::date, 'draft',
      COALESCE(v_actor, (SELECT admin_id FROM public.healthcare_institutions WHERE id = v_bill.hospital_id))
    )
    RETURNING * INTO v_claim;
    v_from_status := NULL;
  ELSE
    v_from_status := v_claim.status;
  END IF;

  -- NEW (20261203): pull the recorded diagnosis onto the claim as
  -- supporting text, unless the claim already carries some (staff may
  -- have corrected it — never overwrite their entry).
  IF v_claim.diagnosis_text IS NULL THEN
    v_diag := public.claim_diagnosis_from_record(v_bill.id);
    IF v_diag ->> 'diagnosis_text' IS NOT NULL THEN
      UPDATE public.insurance_claims
      SET diagnosis_text = v_diag ->> 'diagnosis_text',
          diagnosis_source = v_diag ->> 'diagnosis_source',
          updated_at = now()
      WHERE id = v_claim.id
      RETURNING * INTO v_claim;

      INSERT INTO public.claim_status_events (claim_id, institution_id, from_status, to_status, actor, note)
      VALUES (v_claim.id, v_claim.institution_id, v_claim.status, v_claim.status, v_actor,
              'Diagnosis pulled from the visit record (' || (v_diag ->> 'diagnosis_source') || '): ' || (v_diag ->> 'diagnosis_text'));
    END IF;
  END IF;

  -- Idempotent: this claim already owns active lines for the bill.
  IF EXISTS (
    SELECT 1 FROM public.insurance_claim_lines
    WHERE claim_id = v_claim.id AND line_status = 'active'
  ) THEN
    RETURN jsonb_build_object(
      'claim', to_jsonb(v_claim),
      'already_prepared', true,
      'lines', COALESCE((
        SELECT jsonb_agg(to_jsonb(l) ORDER BY l.line_index)
        FROM public.insurance_claim_lines l
        WHERE l.claim_id = v_claim.id
      ), '[]'::jsonb)
    );
  END IF;

  -- Double-claim guard: another claim already holds these charges.
  SELECT c.claim_number INTO v_other_claim_number
  FROM public.insurance_claim_lines l
  JOIN public.insurance_claims c ON c.id = l.claim_id
  WHERE l.hospital_billing_id = p_billing_id
    AND l.line_status = 'active'
    AND l.claim_id <> v_claim.id
  LIMIT 1;
  IF v_other_claim_number IS NOT NULL THEN
    RAISE EXCEPTION 'These charges are already on claim % — a charge can only be claimed once. If that claim was rejected, reject it here first so the charges are freed for a corrected claim.', v_other_claim_number;
  END IF;

  -- Generate the lines. Claimed amounts are allocated pro-rata over the
  -- bill's charge totals; the last line takes the remainder so the
  -- lines sum EXACTLY to the bill's insurer_portion.
  v_total_lines := jsonb_array_length(v_bill.items);
  FOR v_item, v_idx IN
    SELECT value, ordinality - 1 FROM jsonb_array_elements(v_bill.items) WITH ORDINALITY
  LOOP
    v_count := v_count + 1;
    v_line_total := COALESCE((v_item ->> 'total')::numeric, 0);
    IF v_count = v_total_lines THEN
      v_claimed := round(v_bill.insurer_portion - v_running, 2);
    ELSE
      v_claimed := round(v_line_total / v_bill.total_amount * v_bill.insurer_portion, 2);
    END IF;
    v_running := v_running + v_claimed;

    INSERT INTO public.insurance_claim_lines (
      claim_id, institution_id, hospital_billing_id, line_index,
      service_code, description, category, quantity, unit_price,
      line_total, claimed_amount, diagnosis_code
    ) VALUES (
      v_claim.id, v_bill.hospital_id, v_bill.id, v_idx,
      v_item ->> 'service_code',
      COALESCE(v_item ->> 'description', 'Charge'),
      v_item ->> 'category',
      COALESCE((v_item ->> 'quantity')::integer, 1),
      COALESCE((v_item ->> 'unit_price')::numeric, 0),
      v_line_total, v_claimed,
      CASE WHEN v_claim.diagnosis_codes IS NOT NULL AND array_length(v_claim.diagnosis_codes, 1) > 0
           THEN v_claim.diagnosis_codes[1] END
    );
  END LOOP;

  UPDATE public.insurance_claims
  SET status = 'draft',
      claim_amount = v_bill.insurer_portion,
      claimed_amount = v_bill.insurer_portion,
      payer_code = COALESCE(payer_code, upper(v_bill.insurance_provider)),
      member_number = COALESCE(member_number, v_bill.insurance_policy_number),
      claim_number = COALESCE(claim_number,
        'CLM-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(id::text, '-', ''), 1, 6))),
      service_date = COALESCE(service_date, v_bill.created_at::date),
      updated_at = now()
  WHERE id = v_claim.id
  RETURNING * INTO v_claim;

  INSERT INTO public.claim_status_events (claim_id, institution_id, from_status, to_status, actor, note)
  VALUES (v_claim.id, v_claim.institution_id, v_from_status, 'draft', v_actor,
          'Claim prepared from bill ' || v_bill.invoice_number || ' — lines generated from the bill charges.');

  RETURN jsonb_build_object(
    'claim', to_jsonb(v_claim),
    'already_prepared', false,
    'lines', COALESCE((
      SELECT jsonb_agg(to_jsonb(l) ORDER BY l.line_index)
      FROM public.insurance_claim_lines l
      WHERE l.claim_id = v_claim.id
    ), '[]'::jsonb)
  );
END;
$function$;

-- 4. set_claim_diagnosis_text — staff override of the supporting text -----
CREATE OR REPLACE FUNCTION public.set_claim_diagnosis_text(
  p_claim_id uuid,
  p_text text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_claim public.insurance_claims%ROWTYPE;
  v_text text := NULLIF(btrim(COALESCE(p_text, '')), '');
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to update a claim.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_claim FROM public.insurance_claims WHERE id = p_claim_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That claim could not be found.';
  END IF;

  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(v_claim.institution_id)
     AND NOT public.is_institution_staff(v_claim.institution_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can update its claims.' USING ERRCODE = '42501';
  END IF;

  IF v_claim.status NOT IN ('draft', 'submitted') THEN
    RAISE EXCEPTION 'The diagnosis can only be changed while a claim is a draft or newly submitted.';
  END IF;

  UPDATE public.insurance_claims
  SET diagnosis_text = v_text,
      diagnosis_source = CASE WHEN v_text IS NULL THEN NULL ELSE 'staff entry' END,
      updated_at = now()
  WHERE id = v_claim.id
  RETURNING * INTO v_claim;

  INSERT INTO public.claim_status_events (claim_id, institution_id, from_status, to_status, actor, note)
  VALUES (v_claim.id, v_claim.institution_id, v_claim.status, v_claim.status, v_actor,
          CASE WHEN v_text IS NULL THEN 'Recorded diagnosis cleared by the billing team.'
               ELSE 'Recorded diagnosis updated by the billing team: ' || v_text END);

  RETURN jsonb_build_object('claim', to_jsonb(v_claim));
END;
$function$;

-- RPC access: signed-in staff only; the functions re-check institution
-- membership themselves. (prepare_insurance_claim keeps the grants from
-- 20261202 — CREATE OR REPLACE preserves them; restated for clarity.)
REVOKE EXECUTE ON FUNCTION public.set_claim_diagnosis_text(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.set_claim_diagnosis_text(uuid, text) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.prepare_insurance_claim(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.prepare_insurance_claim(uuid, uuid) TO authenticated;
