-- Corporate credit: fix post_bill_to_corporate_account for the live
-- GENERATED balance column on hospital_billing.
--
-- Live hospital_billing.balance is GENERATED ALWAYS AS
-- (total_amount - paid_amount); the original 20261204 function tried to
-- assign it explicitly and every charge failed with SQLSTATE 428C9
-- ("column balance can only be updated to DEFAULT") — caught by the QA
-- API proof on 2026-12-02 before any real charge was posted. This
-- migration re-creates the function identically except that the bill
-- UPDATE no longer assigns balance; the generated column recomputes
-- from the new paid_amount. Nothing else changes.

CREATE OR REPLACE FUNCTION public.post_bill_to_corporate_account(
  p_billing_id uuid,
  p_account_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_bill public.hospital_billing%ROWTYPE;
  v_account public.corporate_accounts%ROWTYPE;
  v_member public.corporate_account_members%ROWTYPE;
  v_any_member boolean;
  v_patient_name text;
  v_due numeric;
  v_outstanding numeric;
  v_available numeric;
  v_charge public.corporate_charges%ROWTYPE;
  v_services text;
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to post a charge.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_bill FROM public.hospital_billing WHERE id = p_billing_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That bill could not be found.';
  END IF;
  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(v_bill.hospital_id)
     AND NOT public.is_institution_staff(v_bill.hospital_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can post charges to company accounts.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_account FROM public.corporate_accounts WHERE id = p_account_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That company account could not be found.';
  END IF;
  IF v_account.institution_id <> v_bill.hospital_id THEN
    RAISE EXCEPTION 'That company account belongs to a different facility.';
  END IF;
  IF v_account.status <> 'active' THEN
    RAISE EXCEPTION '%''s account is suspended, so no new charges can go on it. Reactivate the account first if the company has settled its position.', v_account.company_name;
  END IF;

  SELECT COALESCE(NULLIF(btrim(COALESCE(first_name, '') || ' ' || COALESCE(last_name, '')), ''), 'Patient')
    INTO v_patient_name FROM public.profiles WHERE id = v_bill.patient_id;

  -- Roster gate: only an ACTIVE authorised member can be charged.
  SELECT * INTO v_member FROM public.corporate_account_members
  WHERE account_id = p_account_id AND patient_id = v_bill.patient_id AND is_active = true;
  IF NOT FOUND THEN
    SELECT EXISTS (
      SELECT 1 FROM public.corporate_account_members
      WHERE account_id = p_account_id AND patient_id = v_bill.patient_id
    ) INTO v_any_member;
    IF v_any_member THEN
      RAISE EXCEPTION '% is on %''s list, but their cover is not active right now, so this charge cannot go on the company account.', v_patient_name, v_account.company_name;
    END IF;
    RAISE EXCEPTION '% is not on %''s authorised list, so this charge cannot go on the company account. Add them to the list first if the company has authorised their cover.', v_patient_name, v_account.company_name;
  END IF;

  IF COALESCE(v_bill.corporate_portion, 0) > 0 THEN
    RAISE EXCEPTION 'This bill has already been posted to a company account.';
  END IF;
  IF v_bill.payment_status = 'paid' THEN
    RAISE EXCEPTION 'This bill is already fully settled, so there is nothing to put on account.';
  END IF;

  -- The non-insurance share still owed by the patient: their portion of
  -- the split less anything already collected at the till. (Insurer
  -- remittances settle claims, not this column, so paid_amount here is
  -- patient-side money only.)
  v_due := round(COALESCE(v_bill.patient_portion, 0) - COALESCE(v_bill.paid_amount, 0), 2);
  IF v_due <= 0 THEN
    IF COALESCE(v_bill.insurer_portion, 0) > 0 AND COALESCE(v_bill.patient_portion, 0) <= 0 THEN
      RAISE EXCEPTION 'The insurer covers this bill in full — there is no patient share to put on the company account.';
    END IF;
    RAISE EXCEPTION 'The patient has already settled their share of this bill, so there is nothing left to put on account.';
  END IF;

  -- Credit limit: exposure is every charge less every payment.
  v_outstanding := public.corporate_account_outstanding(p_account_id);
  v_available := round(v_account.credit_limit - v_outstanding, 2);
  IF v_outstanding + v_due > v_account.credit_limit + 0.005 THEN
    RAISE EXCEPTION 'That charge of K% would take % past its credit limit of K%. The account has K% of credit available.', to_char(v_due, 'FM999,999,990.00'), v_account.company_name, to_char(v_account.credit_limit, 'FM999,999,990.00'), to_char(GREATEST(v_available, 0), 'FM999,999,990.00');
  END IF;

  SELECT string_agg(COALESCE(item ->> 'description', 'Charge'), ', ')
    INTO v_services
  FROM jsonb_array_elements(COALESCE(v_bill.items, '[]'::jsonb)) AS item;

  INSERT INTO public.corporate_charges (
    account_id, institution_id, hospital_billing_id, patient_id,
    patient_name, employee_number, invoice_number, description,
    items, charge_date, amount, created_by
  ) VALUES (
    p_account_id, v_bill.hospital_id, v_bill.id, v_bill.patient_id,
    v_patient_name, v_member.employee_number, v_bill.invoice_number,
    'Bill ' || v_bill.invoice_number || COALESCE(' — ' || v_services, ''),
    COALESCE(v_bill.items, '[]'::jsonb), v_bill.created_at::date,
    v_due, v_actor
  )
  RETURNING * INTO v_charge;

  UPDATE public.hospital_billing
  SET corporate_account_id = p_account_id,
      corporate_portion = v_due,
      paid_amount = round(COALESCE(paid_amount, 0) + v_due, 2),
      payment_status = CASE
        WHEN round(total_amount - (COALESCE(paid_amount, 0) + v_due), 2) <= 0 THEN 'paid'
        ELSE 'partial'
      END,
      updated_at = now()
  WHERE id = v_bill.id;

  INSERT INTO public.corporate_account_events (account_id, institution_id, event_type, actor, detail)
  VALUES (p_account_id, v_bill.hospital_id, 'charge_posted', v_actor,
          'K' || to_char(v_due, 'FM999,999,990.00') || ' posted for ' || v_patient_name ||
          ' (employee no. ' || v_member.employee_number || '), bill ' || v_bill.invoice_number || '.');

  RETURN jsonb_build_object(
    'charge', to_jsonb(v_charge),
    'outstanding', round(v_outstanding + v_due, 2),
    'available_credit', round(v_account.credit_limit - v_outstanding - v_due, 2)
  );
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.post_bill_to_corporate_account(uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.post_bill_to_corporate_account(uuid, uuid) TO authenticated;
