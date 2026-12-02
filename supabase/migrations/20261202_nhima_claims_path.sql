-- NHIMA claims path (2026-12-02)
--
-- Why this exists: create_hospital_bill already splits every insured bill
-- into patient_portion / insurer_portion and auto-files a bare
-- insurance_claims row (amount only, status 'submitted'). Nothing after
-- that existed: no claim lines, no lifecycle discipline, no remittance
-- recording, no audit trail, and no guard against claiming the same
-- charge twice — while rival HMS vendors sell "NHIMA claims submitted
-- from the system" into the same hospitals.
--
-- This migration adds, additively, on top of insurance_claims:
--   1. NHIMA seeded into insurance_providers (coverage terms NHIMA:100
--      already exist in insurance_coverage_terms).
--   2. insurance_claims gains payer_code, member_number,
--      acknowledged_at and paid_amount (remittance roll-up).
--   3. insurance_claim_lines — one row per billed charge on a claim.
--      Claimed amounts are allocated pro-rata from the bill's
--      insurer_portion with a last-line rounding correction, so the
--      lines always sum EXACTLY to the bill's insurance split.
--      A partial unique index makes a bill charge claimable on at most
--      one active claim — double-claiming is refused by the database,
--      not just by the app.
--   4. claim_remittances — payments recorded against a claim.
--   5. claim_status_events — append-only audit trail of every status
--      change and remittance.
--   6. RPCs (SECURITY DEFINER, actor from auth.uid(), plain-language
--      refusals): prepare_insurance_claim, set_claim_diagnosis_codes,
--      transition_insurance_claim, record_claim_remittance.
--      Lifecycle: draft -> submitted -> acknowledged -> paid /
--      partially_paid (via remittances), submitted/acknowledged ->
--      rejected (lines released so a corrected claim can be prepared).
--
-- Submission honesty: NHIMA publishes no third-party claims API.
-- Provider claims run through NHIMA's own APACE biometric system and
-- standard claim forms; the eNHIMA CSV upload covers employer
-- contribution returns, not provider claims. "Submitted" in this
-- workflow therefore means the facility has finalised the claim and
-- exported the standards-shaped CSV claim file for its NHIMA channel —
-- the app never pretends a direct electronic link exists.

-- 1. Seed NHIMA as a known payer -------------------------------------------
INSERT INTO public.insurance_providers (name, code, is_active)
VALUES ('National Health Insurance Management Authority', 'NHIMA', true)
ON CONFLICT (code) DO NOTHING;

-- 2. insurance_claims additions --------------------------------------------
ALTER TABLE public.insurance_claims
  ADD COLUMN IF NOT EXISTS payer_code text,
  ADD COLUMN IF NOT EXISTS member_number text,
  ADD COLUMN IF NOT EXISTS acknowledged_at timestamptz,
  ADD COLUMN IF NOT EXISTS paid_amount numeric(12,2) NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_insurance_claims_bill
  ON public.insurance_claims (hospital_billing_id);
CREATE INDEX IF NOT EXISTS idx_insurance_claims_payer_status
  ON public.insurance_claims (payer_code, status);

COMMENT ON COLUMN public.insurance_claims.payer_code IS 'Payer code matching insurance_providers.code (e.g. NHIMA). Set by prepare_insurance_claim.';
COMMENT ON COLUMN public.insurance_claims.paid_amount IS 'Total remitted by the payer against this claim, maintained only by record_claim_remittance.';

-- 3. Claim lines -------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.insurance_claim_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id uuid NOT NULL REFERENCES public.insurance_claims(id) ON DELETE CASCADE,
  institution_id uuid NOT NULL,
  hospital_billing_id uuid NOT NULL REFERENCES public.hospital_billing(id) ON DELETE CASCADE,
  line_index integer NOT NULL,
  service_code text,
  description text NOT NULL,
  category text,
  quantity integer NOT NULL DEFAULT 1,
  unit_price numeric(12,2) NOT NULL DEFAULT 0,
  line_total numeric(12,2) NOT NULL DEFAULT 0,
  claimed_amount numeric(12,2) NOT NULL DEFAULT 0,
  diagnosis_code text,
  line_status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- A billed charge can sit on at most one ACTIVE claim. When a claim is
-- rejected its lines are released, freeing the charges for a corrected
-- claim; paid and in-flight claims hold their lines forever.
CREATE UNIQUE INDEX IF NOT EXISTS uq_claim_lines_active_bill_line
  ON public.insurance_claim_lines (hospital_billing_id, line_index)
  WHERE line_status = 'active';

CREATE INDEX IF NOT EXISTS idx_claim_lines_claim
  ON public.insurance_claim_lines (claim_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.insurance_claim_lines TO authenticated;

ALTER TABLE public.insurance_claim_lines ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Institution staff manage claim lines" ON public.insurance_claim_lines;
CREATE POLICY "Institution staff manage claim lines"
  ON public.insurance_claim_lines FOR ALL TO authenticated
  USING (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id))
  WITH CHECK (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id));

-- 4. Remittances ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.claim_remittances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id uuid NOT NULL REFERENCES public.insurance_claims(id) ON DELETE CASCADE,
  institution_id uuid NOT NULL,
  amount numeric(12,2) NOT NULL,
  payment_date date NOT NULL DEFAULT current_date,
  payment_method text NOT NULL DEFAULT 'bank_transfer',
  reference text NOT NULL,
  notes text,
  recorded_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_claim_remittances_claim
  ON public.claim_remittances (claim_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.claim_remittances TO authenticated;

ALTER TABLE public.claim_remittances ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Institution staff manage claim remittances" ON public.claim_remittances;
CREATE POLICY "Institution staff manage claim remittances"
  ON public.claim_remittances FOR ALL TO authenticated
  USING (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id))
  WITH CHECK (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id));

-- 5. Status events (append-only audit) -----------------------------------------
CREATE TABLE IF NOT EXISTS public.claim_status_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  claim_id uuid NOT NULL REFERENCES public.insurance_claims(id) ON DELETE CASCADE,
  institution_id uuid NOT NULL,
  from_status text,
  to_status text NOT NULL,
  actor uuid,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_claim_events_claim
  ON public.claim_status_events (claim_id, created_at);

-- Readable by the institution's billing team; writable only through the
-- SECURITY DEFINER claim RPCs (no client INSERT grant) so the trail
-- cannot be rewritten from the app.
GRANT SELECT ON public.claim_status_events TO authenticated;

ALTER TABLE public.claim_status_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Institution staff read claim events" ON public.claim_status_events;
CREATE POLICY "Institution staff read claim events"
  ON public.claim_status_events FOR SELECT TO authenticated
  USING (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id));

-- 6. prepare_insurance_claim ---------------------------------------------------
-- Adopts (or creates) the claim for a bill and generates its lines from
-- the bill's charges. Idempotent for the claim that already owns the
-- lines; refuses, in plain language, when another claim holds them.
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

-- 7. set_claim_diagnosis_codes -------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_claim_diagnosis_codes(
  p_claim_id uuid,
  p_diagnosis_codes text[]
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_claim public.insurance_claims%ROWTYPE;
  v_codes text[] := ARRAY[]::text[];
  v_code text;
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
    RAISE EXCEPTION 'Diagnosis codes can only be changed while a claim is a draft or newly submitted.';
  END IF;

  FOREACH v_code IN ARRAY COALESCE(p_diagnosis_codes, ARRAY[]::text[])
  LOOP
    v_code := upper(btrim(v_code));
    IF v_code <> '' AND NOT (v_code = ANY (v_codes)) THEN
      v_codes := array_append(v_codes, v_code);
    END IF;
  END LOOP;
  IF array_length(v_codes, 1) IS NULL THEN
    RAISE EXCEPTION 'Add at least one diagnosis code (ICD-10) — NHIMA will not process a claim without one.';
  END IF;

  UPDATE public.insurance_claims
  SET diagnosis_codes = v_codes, updated_at = now()
  WHERE id = v_claim.id
  RETURNING * INTO v_claim;

  UPDATE public.insurance_claim_lines
  SET diagnosis_code = v_codes[1]
  WHERE claim_id = v_claim.id AND diagnosis_code IS NULL;

  INSERT INTO public.claim_status_events (claim_id, institution_id, from_status, to_status, actor, note)
  VALUES (v_claim.id, v_claim.institution_id, v_claim.status, v_claim.status, v_actor,
          'Diagnosis codes set: ' || array_to_string(v_codes, ', '));

  RETURN jsonb_build_object('claim', to_jsonb(v_claim));
END;
$function$;

-- 8. transition_insurance_claim --------------------------------------------------
CREATE OR REPLACE FUNCTION public.transition_insurance_claim(
  p_claim_id uuid,
  p_to_status text,
  p_note text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_claim public.insurance_claims%ROWTYPE;
  v_from text;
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

  v_from := v_claim.status;

  IF NOT (
    (v_from = 'draft' AND p_to_status = 'submitted') OR
    (v_from = 'submitted' AND p_to_status = 'acknowledged') OR
    (v_from = 'submitted' AND p_to_status = 'rejected') OR
    (v_from = 'acknowledged' AND p_to_status = 'rejected')
  ) THEN
    RAISE EXCEPTION 'A claim that is % cannot be marked as % from here.', v_from, p_to_status;
  END IF;

  IF p_to_status = 'submitted' THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.insurance_claim_lines
      WHERE claim_id = v_claim.id AND line_status = 'active'
    ) THEN
      RAISE EXCEPTION 'Prepare this claim from its bill first — it has no charge lines yet.';
    END IF;
    IF v_claim.diagnosis_codes IS NULL OR array_length(v_claim.diagnosis_codes, 1) IS NULL THEN
      RAISE EXCEPTION 'Add at least one diagnosis code (ICD-10) to this claim before submitting it.';
    END IF;
    UPDATE public.insurance_claims
    SET status = 'submitted', submitted_at = now(), updated_at = now()
    WHERE id = v_claim.id
    RETURNING * INTO v_claim;
  ELSIF p_to_status = 'acknowledged' THEN
    UPDATE public.insurance_claims
    SET status = 'acknowledged', acknowledged_at = now(), updated_at = now()
    WHERE id = v_claim.id
    RETURNING * INTO v_claim;
  ELSIF p_to_status = 'rejected' THEN
    IF p_note IS NULL OR btrim(p_note) = '' THEN
      RAISE EXCEPTION 'Add the reason the payer gave for rejecting this claim, so the team can fix and resubmit it.';
    END IF;
    UPDATE public.insurance_claims
    SET status = 'rejected', rejection_reason = btrim(p_note),
        processed_at = now(), updated_at = now()
    WHERE id = v_claim.id
    RETURNING * INTO v_claim;
    -- Free the charges so a corrected claim can be prepared.
    UPDATE public.insurance_claim_lines
    SET line_status = 'released'
    WHERE claim_id = v_claim.id AND line_status = 'active';
  END IF;

  INSERT INTO public.claim_status_events (claim_id, institution_id, from_status, to_status, actor, note)
  VALUES (v_claim.id, v_claim.institution_id, v_from, p_to_status, v_actor, p_note);

  RETURN jsonb_build_object('claim', to_jsonb(v_claim));
END;
$function$;

-- 9. record_claim_remittance -----------------------------------------------------
CREATE OR REPLACE FUNCTION public.record_claim_remittance(
  p_claim_id uuid,
  p_amount numeric,
  p_reference text,
  p_payment_method text DEFAULT 'bank_transfer',
  p_payment_date date DEFAULT current_date,
  p_notes text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_claim public.insurance_claims%ROWTYPE;
  v_ceiling numeric;
  v_outstanding numeric;
  v_new_paid numeric;
  v_new_status text;
  v_from_status text;
  v_remit public.claim_remittances%ROWTYPE;
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to record a payment.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_claim FROM public.insurance_claims WHERE id = p_claim_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That claim could not be found.';
  END IF;

  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(v_claim.institution_id)
     AND NOT public.is_institution_staff(v_claim.institution_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can record payments on its claims.' USING ERRCODE = '42501';
  END IF;

  IF v_claim.status NOT IN ('acknowledged', 'partially_paid') THEN
    RAISE EXCEPTION 'Payments can only be recorded once the payer has acknowledged this claim.';
  END IF;
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Enter the amount the payer actually paid.';
  END IF;
  IF p_reference IS NULL OR btrim(p_reference) = '' THEN
    RAISE EXCEPTION 'Add the remittance advice reference so this payment can be traced later.';
  END IF;

  v_ceiling := COALESCE(v_claim.approved_amount, v_claim.claim_amount);
  v_outstanding := round(v_ceiling - COALESCE(v_claim.paid_amount, 0), 2);
  IF round(p_amount, 2) > v_outstanding + 0.005 THEN
    RAISE EXCEPTION 'That is more than the K% still outstanding on this claim.', to_char(v_outstanding, 'FM999,999,990.00');
  END IF;

  INSERT INTO public.claim_remittances (
    claim_id, institution_id, amount, payment_date, payment_method,
    reference, notes, recorded_by
  ) VALUES (
    v_claim.id, v_claim.institution_id, round(p_amount, 2),
    COALESCE(p_payment_date, current_date),
    COALESCE(NULLIF(btrim(p_payment_method), ''), 'bank_transfer'),
    btrim(p_reference), p_notes, COALESCE(v_actor, v_claim.created_by)
  )
  RETURNING * INTO v_remit;

  v_new_paid := round(COALESCE(v_claim.paid_amount, 0) + p_amount, 2);
  v_new_status := CASE WHEN v_new_paid >= v_ceiling - 0.005 THEN 'paid' ELSE 'partially_paid' END;
  v_from_status := v_claim.status;

  UPDATE public.insurance_claims
  SET paid_amount = v_new_paid,
      status = v_new_status,
      approved_amount = COALESCE(approved_amount, claim_amount),
      processed_at = CASE WHEN v_new_status = 'paid' THEN now() ELSE processed_at END,
      updated_at = now()
  WHERE id = v_claim.id
  RETURNING * INTO v_claim;

  INSERT INTO public.claim_status_events (claim_id, institution_id, from_status, to_status, actor, note)
  VALUES (v_claim.id, v_claim.institution_id, v_from_status, v_new_status, v_actor,
          'Remittance of K' || to_char(round(p_amount, 2), 'FM999,999,990.00') ||
          ' recorded (ref ' || btrim(p_reference) || ').');

  RETURN jsonb_build_object(
    'claim', to_jsonb(v_claim),
    'remittance', to_jsonb(v_remit),
    'outstanding', round(v_ceiling - v_new_paid, 2)
  );
END;
$function$;

-- RPC access: signed-in staff only; the functions re-check institution
-- membership themselves.
REVOKE EXECUTE ON FUNCTION public.prepare_insurance_claim(uuid, uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.set_claim_diagnosis_codes(uuid, text[]) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.transition_insurance_claim(uuid, text, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.record_claim_remittance(uuid, numeric, text, text, date, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.prepare_insurance_claim(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_claim_diagnosis_codes(uuid, text[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.transition_insurance_claim(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_claim_remittance(uuid, numeric, text, text, date, text) TO authenticated;
