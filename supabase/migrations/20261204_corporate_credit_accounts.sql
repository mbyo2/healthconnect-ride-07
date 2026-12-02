-- Corporate credit accounts (2026-12-02)
--
-- Why this exists: Zambian facilities routinely treat staff of known
-- companies on account — mines, banks, NGOs, factories run staff
-- medical schemes where the patient is treated, the charge goes on the
-- employer's account, and the company settles on terms (usually
-- monthly). Doc'O Clock's payers were only the patient and an insurer:
-- a facility could improvise by typing the employer's name into the
-- insurance field, but then anyone could claim to work there, nothing
-- enforced the agreed credit limit, and month-end meant assembling the
-- company's bill by hand from separate claims.
--
-- This migration adds a third payer path — the corporate account —
-- alongside patient and insurer, WITHOUT touching insurer/NHIMA claim
-- behaviour:
--   1. corporate_accounts — one row per company per institution:
--      contacts, credit limit (ZMW), settlement terms (days), status
--      active/suspended.
--   2. corporate_account_members — the authorised roster. A charge can
--      only be posted for an ACTIVE member, identified by employee /
--      staff number.
--   3. corporate_charges — one row per bill posted to an account. The
--      amount is the bill's non-insurance share (patient_portion less
--      anything the patient already paid at the till), so the split
--      reconciles exactly: insurer_portion + cash paid +
--      corporate_portion = the patient's and insurer's shares of the
--      bill. hospital_billing gains corporate_account_id /
--      corporate_portion so the bill itself shows who settled it.
--   4. corporate_statements + corporate_statement_payments — one
--      consolidated, itemised statement per account per period
--      (open -> issued -> partially_paid -> paid); payments follow the
--      claim-remittance pattern (reference required, over-payment
--      refused).
--   5. corporate_account_events — append-only audit of every account,
--      roster, charge, statement and payment event; writable only
--      through the RPCs below.
--   6. RPCs (SECURITY DEFINER, actor from auth.uid(), plain-language
--      refusals) for every mutation, plus read RPCs for balances and
--      aged debtors. Ageing buckets are the standard aged-debtors
--      layout by days since the charge date (the bill date): current
--      (0-30), 31-60, 61-90, 90+. Settlement terms drive each
--      statement's due date (period end + terms).
--
-- Credit exposure is charges minus payments across the whole account
-- (statemented or not), allocated FIFO for ageing, so a charge counts
-- against the limit from the moment it is posted.

-- 1. Accounts ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.corporate_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid NOT NULL,
  company_name text NOT NULL,
  contact_person text,
  billing_email text,
  billing_phone text,
  credit_limit numeric(12,2) NOT NULL DEFAULT 0,
  settlement_terms_days integer NOT NULL DEFAULT 30,
  status text NOT NULL DEFAULT 'active',
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT corporate_accounts_status_check CHECK (status IN ('active', 'suspended')),
  CONSTRAINT corporate_accounts_limit_check CHECK (credit_limit >= 0),
  CONSTRAINT corporate_accounts_terms_check CHECK (settlement_terms_days >= 0)
);

CREATE INDEX IF NOT EXISTS idx_corporate_accounts_institution
  ON public.corporate_accounts (institution_id, company_name);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.corporate_accounts TO authenticated;

ALTER TABLE public.corporate_accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Institution staff manage corporate accounts" ON public.corporate_accounts;
CREATE POLICY "Institution staff manage corporate accounts"
  ON public.corporate_accounts FOR ALL TO authenticated
  USING (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id))
  WITH CHECK (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id));

-- 2. Authorised roster -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.corporate_account_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid NOT NULL REFERENCES public.corporate_accounts(id) ON DELETE CASCADE,
  institution_id uuid NOT NULL,
  patient_id uuid NOT NULL,
  employee_number text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT corporate_members_unique_patient UNIQUE (account_id, patient_id)
);

CREATE INDEX IF NOT EXISTS idx_corporate_members_account
  ON public.corporate_account_members (account_id, is_active);
CREATE INDEX IF NOT EXISTS idx_corporate_members_patient
  ON public.corporate_account_members (patient_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.corporate_account_members TO authenticated;

ALTER TABLE public.corporate_account_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Institution staff manage corporate roster" ON public.corporate_account_members;
CREATE POLICY "Institution staff manage corporate roster"
  ON public.corporate_account_members FOR ALL TO authenticated
  USING (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id))
  WITH CHECK (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id));

-- 3. Charges ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.corporate_charges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid NOT NULL REFERENCES public.corporate_accounts(id) ON DELETE CASCADE,
  institution_id uuid NOT NULL,
  hospital_billing_id uuid NOT NULL REFERENCES public.hospital_billing(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL,
  patient_name text NOT NULL,
  employee_number text NOT NULL,
  invoice_number text NOT NULL,
  description text NOT NULL,
  items jsonb NOT NULL DEFAULT '[]'::jsonb,
  charge_date date NOT NULL,
  amount numeric(12,2) NOT NULL,
  statement_id uuid,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT corporate_charges_amount_check CHECK (amount > 0)
);

-- A bill's patient share can be posted to a company account once.
CREATE UNIQUE INDEX IF NOT EXISTS uq_corporate_charges_bill
  ON public.corporate_charges (hospital_billing_id);
CREATE INDEX IF NOT EXISTS idx_corporate_charges_account
  ON public.corporate_charges (account_id, charge_date);
CREATE INDEX IF NOT EXISTS idx_corporate_charges_statement
  ON public.corporate_charges (statement_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.corporate_charges TO authenticated;

ALTER TABLE public.corporate_charges ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Institution staff manage corporate charges" ON public.corporate_charges;
CREATE POLICY "Institution staff manage corporate charges"
  ON public.corporate_charges FOR ALL TO authenticated
  USING (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id))
  WITH CHECK (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id));

-- The bill itself records the third payer, next to patient/insurer.
ALTER TABLE public.hospital_billing
  ADD COLUMN IF NOT EXISTS corporate_account_id uuid,
  ADD COLUMN IF NOT EXISTS corporate_portion numeric(12,2) NOT NULL DEFAULT 0;

COMMENT ON COLUMN public.hospital_billing.corporate_portion IS 'Share of this bill posted to a corporate (employer) credit account by post_bill_to_corporate_account. patient cash paid + corporate_portion = patient_portion.';
COMMENT ON COLUMN public.hospital_billing.corporate_account_id IS 'Corporate account that settled the patient share of this bill, if any.';

-- 4. Statements ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.corporate_statements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid NOT NULL REFERENCES public.corporate_accounts(id) ON DELETE CASCADE,
  institution_id uuid NOT NULL,
  statement_number text NOT NULL,
  period_start date NOT NULL,
  period_end date NOT NULL,
  due_date date,
  total_amount numeric(12,2) NOT NULL DEFAULT 0,
  paid_amount numeric(12,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'open',
  issued_at timestamptz,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT corporate_statements_status_check
    CHECK (status IN ('open', 'issued', 'partially_paid', 'paid'))
);

CREATE INDEX IF NOT EXISTS idx_corporate_statements_account
  ON public.corporate_statements (account_id, status);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.corporate_statements TO authenticated;

ALTER TABLE public.corporate_statements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Institution staff manage corporate statements" ON public.corporate_statements;
CREATE POLICY "Institution staff manage corporate statements"
  ON public.corporate_statements FOR ALL TO authenticated
  USING (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id))
  WITH CHECK (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id));

-- Charges point at their statement (FK added after the table exists).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'corporate_charges_statement_fk'
  ) THEN
    ALTER TABLE public.corporate_charges
      ADD CONSTRAINT corporate_charges_statement_fk
      FOREIGN KEY (statement_id) REFERENCES public.corporate_statements(id) ON DELETE SET NULL;
  END IF;
END $$;

-- 5. Statement payments ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.corporate_statement_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  statement_id uuid NOT NULL REFERENCES public.corporate_statements(id) ON DELETE CASCADE,
  account_id uuid NOT NULL REFERENCES public.corporate_accounts(id) ON DELETE CASCADE,
  institution_id uuid NOT NULL,
  amount numeric(12,2) NOT NULL,
  payment_date date NOT NULL DEFAULT current_date,
  payment_method text NOT NULL DEFAULT 'bank_transfer',
  reference text NOT NULL,
  notes text,
  recorded_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT corporate_statement_payments_amount_check CHECK (amount > 0)
);

CREATE INDEX IF NOT EXISTS idx_corporate_statement_payments_statement
  ON public.corporate_statement_payments (statement_id);
CREATE INDEX IF NOT EXISTS idx_corporate_statement_payments_account
  ON public.corporate_statement_payments (account_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.corporate_statement_payments TO authenticated;

ALTER TABLE public.corporate_statement_payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Institution staff manage corporate payments" ON public.corporate_statement_payments;
CREATE POLICY "Institution staff manage corporate payments"
  ON public.corporate_statement_payments FOR ALL TO authenticated
  USING (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id))
  WITH CHECK (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id));

-- 6. Audit events (append-only) ------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.corporate_account_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id uuid NOT NULL REFERENCES public.corporate_accounts(id) ON DELETE CASCADE,
  institution_id uuid NOT NULL,
  event_type text NOT NULL,
  actor uuid,
  detail text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_corporate_events_account
  ON public.corporate_account_events (account_id, created_at);

-- Readable by the institution's billing team; writable only through the
-- SECURITY DEFINER RPCs below (no client INSERT grant) so the trail
-- cannot be rewritten from the app.
GRANT SELECT ON public.corporate_account_events TO authenticated;

ALTER TABLE public.corporate_account_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Institution staff read corporate events" ON public.corporate_account_events;
CREATE POLICY "Institution staff read corporate events"
  ON public.corporate_account_events FOR SELECT TO authenticated
  USING (public.is_institution_staff(institution_id, auth.uid()) OR public.is_institution_admin(institution_id));

-- 7. Internal helpers (not callable from the client) ---------------------------------
-- Total exposure on an account: every charge ever posted, minus every
-- payment recorded against its statements.
CREATE OR REPLACE FUNCTION public.corporate_account_outstanding(p_account_id uuid)
RETURNS numeric
LANGUAGE sql
STABLE
SET search_path TO 'public'
AS $function$
  SELECT round(COALESCE((
    SELECT sum(amount) FROM public.corporate_charges WHERE account_id = p_account_id
  ), 0) - COALESCE((
    SELECT sum(amount) FROM public.corporate_statement_payments WHERE account_id = p_account_id
  ), 0), 2);
$function$;

REVOKE ALL ON FUNCTION public.corporate_account_outstanding(uuid) FROM PUBLIC, authenticated, anon;

-- 8. create_corporate_account ----------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_corporate_account(
  p_institution_id uuid,
  p_company_name text,
  p_contact_person text DEFAULT NULL,
  p_billing_email text DEFAULT NULL,
  p_billing_phone text DEFAULT NULL,
  p_credit_limit numeric DEFAULT 0,
  p_settlement_terms_days integer DEFAULT 30
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_account public.corporate_accounts%ROWTYPE;
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to open a company account.' USING ERRCODE = '42501';
  END IF;
  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(p_institution_id)
     AND NOT public.is_institution_staff(p_institution_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can open company accounts here.' USING ERRCODE = '42501';
  END IF;
  IF p_company_name IS NULL OR btrim(p_company_name) = '' THEN
    RAISE EXCEPTION 'Enter the company name.';
  END IF;
  IF COALESCE(p_credit_limit, 0) < 0 THEN
    RAISE EXCEPTION 'The credit limit cannot be less than zero.';
  END IF;
  IF COALESCE(p_settlement_terms_days, 30) < 0 THEN
    RAISE EXCEPTION 'Settlement terms cannot be less than zero days.';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.corporate_accounts
    WHERE institution_id = p_institution_id
      AND lower(company_name) = lower(btrim(p_company_name))
  ) THEN
    RAISE EXCEPTION 'This facility already has a company account for %. Open that account instead of creating a second one.', btrim(p_company_name);
  END IF;

  INSERT INTO public.corporate_accounts (
    institution_id, company_name, contact_person, billing_email,
    billing_phone, credit_limit, settlement_terms_days, status, created_by
  ) VALUES (
    p_institution_id, btrim(p_company_name), NULLIF(btrim(COALESCE(p_contact_person, '')), ''),
    NULLIF(btrim(COALESCE(p_billing_email, '')), ''), NULLIF(btrim(COALESCE(p_billing_phone, '')), ''),
    round(COALESCE(p_credit_limit, 0), 2), COALESCE(p_settlement_terms_days, 30),
    'active', v_actor
  )
  RETURNING * INTO v_account;

  INSERT INTO public.corporate_account_events (account_id, institution_id, event_type, actor, detail)
  VALUES (v_account.id, p_institution_id, 'account_created', v_actor,
          'Account opened for ' || v_account.company_name ||
          ' with a credit limit of K' || to_char(v_account.credit_limit, 'FM999,999,990.00') ||
          ' and ' || v_account.settlement_terms_days || '-day settlement terms.');

  RETURN jsonb_build_object('account', to_jsonb(v_account));
END;
$function$;

-- 9. update_corporate_account ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_corporate_account(
  p_account_id uuid,
  p_company_name text DEFAULT NULL,
  p_contact_person text DEFAULT NULL,
  p_billing_email text DEFAULT NULL,
  p_billing_phone text DEFAULT NULL,
  p_credit_limit numeric DEFAULT NULL,
  p_settlement_terms_days integer DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_account public.corporate_accounts%ROWTYPE;
  v_outstanding numeric;
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to update a company account.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_account FROM public.corporate_accounts WHERE id = p_account_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That company account could not be found.';
  END IF;
  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(v_account.institution_id)
     AND NOT public.is_institution_staff(v_account.institution_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can update its company accounts.' USING ERRCODE = '42501';
  END IF;

  IF p_credit_limit IS NOT NULL THEN
    IF p_credit_limit < 0 THEN
      RAISE EXCEPTION 'The credit limit cannot be less than zero.';
    END IF;
    v_outstanding := public.corporate_account_outstanding(p_account_id);
    IF round(p_credit_limit, 2) < v_outstanding - 0.005 THEN
      RAISE EXCEPTION 'The company already owes K% on this account, so the limit cannot be set below that. Collect the balance or set a higher limit.', to_char(v_outstanding, 'FM999,999,990.00');
    END IF;
  END IF;
  IF p_settlement_terms_days IS NOT NULL AND p_settlement_terms_days < 0 THEN
    RAISE EXCEPTION 'Settlement terms cannot be less than zero days.';
  END IF;
  IF p_company_name IS NOT NULL AND btrim(p_company_name) = '' THEN
    RAISE EXCEPTION 'The company name cannot be blank.';
  END IF;

  UPDATE public.corporate_accounts
  SET company_name = COALESCE(NULLIF(btrim(p_company_name), ''), company_name),
      contact_person = CASE WHEN p_contact_person IS NULL THEN contact_person ELSE NULLIF(btrim(p_contact_person), '') END,
      billing_email = CASE WHEN p_billing_email IS NULL THEN billing_email ELSE NULLIF(btrim(p_billing_email), '') END,
      billing_phone = CASE WHEN p_billing_phone IS NULL THEN billing_phone ELSE NULLIF(btrim(p_billing_phone), '') END,
      credit_limit = COALESCE(round(p_credit_limit, 2), credit_limit),
      settlement_terms_days = COALESCE(p_settlement_terms_days, settlement_terms_days),
      updated_at = now()
  WHERE id = p_account_id
  RETURNING * INTO v_account;

  INSERT INTO public.corporate_account_events (account_id, institution_id, event_type, actor, detail)
  VALUES (v_account.id, v_account.institution_id, 'account_updated', v_actor,
          'Account details updated. Credit limit K' || to_char(v_account.credit_limit, 'FM999,999,990.00') ||
          ', terms ' || v_account.settlement_terms_days || ' days.');

  RETURN jsonb_build_object('account', to_jsonb(v_account));
END;
$function$;

-- 10. set_corporate_account_status ----------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_corporate_account_status(
  p_account_id uuid,
  p_status text,
  p_reason text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_account public.corporate_accounts%ROWTYPE;
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to update a company account.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_account FROM public.corporate_accounts WHERE id = p_account_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That company account could not be found.';
  END IF;
  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(v_account.institution_id)
     AND NOT public.is_institution_staff(v_account.institution_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can update its company accounts.' USING ERRCODE = '42501';
  END IF;
  IF p_status NOT IN ('active', 'suspended') THEN
    RAISE EXCEPTION 'A company account is either active or suspended.';
  END IF;
  IF v_account.status = p_status THEN
    RAISE EXCEPTION 'This account is already %.', p_status;
  END IF;

  UPDATE public.corporate_accounts
  SET status = p_status, updated_at = now()
  WHERE id = p_account_id
  RETURNING * INTO v_account;

  INSERT INTO public.corporate_account_events (account_id, institution_id, event_type, actor, detail)
  VALUES (v_account.id, v_account.institution_id,
          CASE WHEN p_status = 'suspended' THEN 'account_suspended' ELSE 'account_reactivated' END,
          v_actor,
          CASE WHEN p_status = 'suspended'
               THEN 'Account suspended. No new charges can go on this account.' ||
                    COALESCE(' Reason: ' || btrim(p_reason), '')
               ELSE 'Account reactivated. Charges can go on this account again.' END);

  RETURN jsonb_build_object('account', to_jsonb(v_account));
END;
$function$;

-- 11. Roster ----------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.add_corporate_member(
  p_account_id uuid,
  p_patient_id uuid,
  p_employee_number text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_account public.corporate_accounts%ROWTYPE;
  v_member public.corporate_account_members%ROWTYPE;
  v_patient_name text;
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to update the company list.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_account FROM public.corporate_accounts WHERE id = p_account_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That company account could not be found.';
  END IF;
  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(v_account.institution_id)
     AND NOT public.is_institution_staff(v_account.institution_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can manage its company lists.' USING ERRCODE = '42501';
  END IF;
  IF p_employee_number IS NULL OR btrim(p_employee_number) = '' THEN
    RAISE EXCEPTION 'Enter the employee or staff number the company gave this person — it is how the company will recognise them on the statement.';
  END IF;

  SELECT COALESCE(NULLIF(btrim(COALESCE(first_name, '') || ' ' || COALESCE(last_name, '')), ''), 'Patient')
    INTO v_patient_name FROM public.profiles WHERE id = p_patient_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That patient could not be found.';
  END IF;

  SELECT * INTO v_member FROM public.corporate_account_members
  WHERE account_id = p_account_id AND patient_id = p_patient_id;
  IF FOUND THEN
    IF v_member.is_active AND v_member.employee_number = btrim(p_employee_number) THEN
      RAISE EXCEPTION '% is already on %''s authorised list.', v_patient_name, v_account.company_name;
    END IF;
    UPDATE public.corporate_account_members
    SET is_active = true, employee_number = btrim(p_employee_number), updated_at = now()
    WHERE id = v_member.id
    RETURNING * INTO v_member;
  ELSE
    INSERT INTO public.corporate_account_members (
      account_id, institution_id, patient_id, employee_number, is_active, created_by
    ) VALUES (
      p_account_id, v_account.institution_id, p_patient_id, btrim(p_employee_number), true, v_actor
    )
    RETURNING * INTO v_member;
  END IF;

  INSERT INTO public.corporate_account_events (account_id, institution_id, event_type, actor, detail)
  VALUES (v_account.id, v_account.institution_id, 'member_added', v_actor,
          v_patient_name || ' (employee no. ' || v_member.employee_number || ') added to the authorised list.');

  RETURN jsonb_build_object('member', to_jsonb(v_member), 'patient_name', v_patient_name);
END;
$function$;

CREATE OR REPLACE FUNCTION public.set_corporate_member_active(
  p_member_id uuid,
  p_is_active boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_member public.corporate_account_members%ROWTYPE;
  v_company text;
  v_patient_name text;
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to update the company list.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_member FROM public.corporate_account_members WHERE id = p_member_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That list entry could not be found.';
  END IF;
  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(v_member.institution_id)
     AND NOT public.is_institution_staff(v_member.institution_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can manage its company lists.' USING ERRCODE = '42501';
  END IF;

  SELECT company_name INTO v_company FROM public.corporate_accounts WHERE id = v_member.account_id;
  SELECT COALESCE(NULLIF(btrim(COALESCE(first_name, '') || ' ' || COALESCE(last_name, '')), ''), 'Patient')
    INTO v_patient_name FROM public.profiles WHERE id = v_member.patient_id;

  UPDATE public.corporate_account_members
  SET is_active = p_is_active, updated_at = now()
  WHERE id = p_member_id
  RETURNING * INTO v_member;

  INSERT INTO public.corporate_account_events (account_id, institution_id, event_type, actor, detail)
  VALUES (v_member.account_id, v_member.institution_id,
          CASE WHEN p_is_active THEN 'member_reactivated' ELSE 'member_deactivated' END,
          v_actor,
          v_patient_name || ' (employee no. ' || v_member.employee_number || ')' ||
          CASE WHEN p_is_active THEN ' reactivated on ' ELSE ' removed from ' END ||
          v_company || '''s authorised list.');

  RETURN jsonb_build_object('member', to_jsonb(v_member));
END;
$function$;

-- 12. post_bill_to_corporate_account ------------------------------------------------------------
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
      balance = round(total_amount - (COALESCE(paid_amount, 0) + v_due), 2),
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

-- 13. Statements ----------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.generate_corporate_statement(
  p_account_id uuid,
  p_period_start date,
  p_period_end date
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_account public.corporate_accounts%ROWTYPE;
  v_statement public.corporate_statements%ROWTYPE;
  v_total numeric;
  v_count integer;
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to prepare a statement.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_account FROM public.corporate_accounts WHERE id = p_account_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That company account could not be found.';
  END IF;
  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(v_account.institution_id)
     AND NOT public.is_institution_staff(v_account.institution_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can prepare its company statements.' USING ERRCODE = '42501';
  END IF;
  IF p_period_start IS NULL OR p_period_end IS NULL OR p_period_end < p_period_start THEN
    RAISE EXCEPTION 'Choose a statement period with an end date on or after its start date.';
  END IF;

  SELECT COALESCE(sum(amount), 0), count(*) INTO v_total, v_count
  FROM public.corporate_charges
  WHERE account_id = p_account_id
    AND statement_id IS NULL
    AND charge_date BETWEEN p_period_start AND p_period_end;
  IF v_count = 0 THEN
    RAISE EXCEPTION 'There are no charges for % in that period that are not already on a statement.', v_account.company_name;
  END IF;

  INSERT INTO public.corporate_statements (
    account_id, institution_id, statement_number, period_start,
    period_end, due_date, total_amount, paid_amount, status, created_by
  ) VALUES (
    p_account_id, v_account.institution_id,
    'STMT-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6)),
    p_period_start, p_period_end,
    p_period_end + v_account.settlement_terms_days,
    round(v_total, 2), 0, 'open', v_actor
  )
  RETURNING * INTO v_statement;

  UPDATE public.corporate_charges
  SET statement_id = v_statement.id
  WHERE account_id = p_account_id
    AND statement_id IS NULL
    AND charge_date BETWEEN p_period_start AND p_period_end;

  INSERT INTO public.corporate_account_events (account_id, institution_id, event_type, actor, detail)
  VALUES (p_account_id, v_account.institution_id, 'statement_generated', v_actor,
          'Statement ' || v_statement.statement_number || ' prepared for ' ||
          to_char(p_period_start, 'DD Mon YYYY') || ' – ' || to_char(p_period_end, 'DD Mon YYYY') ||
          ': ' || v_count || ' charge(s) totalling K' || to_char(round(v_total, 2), 'FM999,999,990.00') || '.');

  RETURN jsonb_build_object(
    'statement', to_jsonb(v_statement),
    'charge_count', v_count
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.issue_corporate_statement(
  p_statement_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_statement public.corporate_statements%ROWTYPE;
  v_company text;
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to issue a statement.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_statement FROM public.corporate_statements WHERE id = p_statement_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That statement could not be found.';
  END IF;
  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(v_statement.institution_id)
     AND NOT public.is_institution_staff(v_statement.institution_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can issue its company statements.' USING ERRCODE = '42501';
  END IF;
  IF v_statement.status <> 'open' THEN
    RAISE EXCEPTION 'Only a statement that is still being prepared can be issued — this one is already %.', v_statement.status;
  END IF;

  SELECT company_name INTO v_company FROM public.corporate_accounts WHERE id = v_statement.account_id;

  UPDATE public.corporate_statements
  SET status = 'issued', issued_at = now(), updated_at = now()
  WHERE id = p_statement_id
  RETURNING * INTO v_statement;

  INSERT INTO public.corporate_account_events (account_id, institution_id, event_type, actor, detail)
  VALUES (v_statement.account_id, v_statement.institution_id, 'statement_issued', v_actor,
          'Statement ' || v_statement.statement_number || ' issued to ' || v_company ||
          ' for K' || to_char(v_statement.total_amount, 'FM999,999,990.00') ||
          ', due ' || to_char(v_statement.due_date, 'DD Mon YYYY') || '.');

  RETURN jsonb_build_object('statement', to_jsonb(v_statement));
END;
$function$;

CREATE OR REPLACE FUNCTION public.record_corporate_statement_payment(
  p_statement_id uuid,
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
  v_statement public.corporate_statements%ROWTYPE;
  v_payment public.corporate_statement_payments%ROWTYPE;
  v_outstanding numeric;
  v_new_paid numeric;
  v_new_status text;
  v_company text;
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to record a payment.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_statement FROM public.corporate_statements WHERE id = p_statement_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That statement could not be found.';
  END IF;
  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(v_statement.institution_id)
     AND NOT public.is_institution_staff(v_statement.institution_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can record payments on its company statements.' USING ERRCODE = '42501';
  END IF;

  IF v_statement.status = 'open' THEN
    RAISE EXCEPTION 'Issue this statement to the company before recording payments against it.';
  END IF;
  IF v_statement.status = 'paid' THEN
    RAISE EXCEPTION 'This statement is already fully paid.';
  END IF;
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'Enter the amount the company actually paid.';
  END IF;
  IF p_reference IS NULL OR btrim(p_reference) = '' THEN
    RAISE EXCEPTION 'Add the payment reference so this payment can be traced later.';
  END IF;

  v_outstanding := round(v_statement.total_amount - COALESCE(v_statement.paid_amount, 0), 2);
  IF round(p_amount, 2) > v_outstanding + 0.005 THEN
    RAISE EXCEPTION 'That is more than the K% still outstanding on this statement.', to_char(v_outstanding, 'FM999,999,990.00');
  END IF;

  SELECT company_name INTO v_company FROM public.corporate_accounts WHERE id = v_statement.account_id;

  INSERT INTO public.corporate_statement_payments (
    statement_id, account_id, institution_id, amount, payment_date,
    payment_method, reference, notes, recorded_by
  ) VALUES (
    v_statement.id, v_statement.account_id, v_statement.institution_id,
    round(p_amount, 2), COALESCE(p_payment_date, current_date),
    COALESCE(NULLIF(btrim(p_payment_method), ''), 'bank_transfer'),
    btrim(p_reference), p_notes, v_actor
  )
  RETURNING * INTO v_payment;

  v_new_paid := round(COALESCE(v_statement.paid_amount, 0) + p_amount, 2);
  v_new_status := CASE WHEN v_new_paid >= v_statement.total_amount - 0.005 THEN 'paid' ELSE 'partially_paid' END;

  UPDATE public.corporate_statements
  SET paid_amount = v_new_paid, status = v_new_status, updated_at = now()
  WHERE id = v_statement.id
  RETURNING * INTO v_statement;

  INSERT INTO public.corporate_account_events (account_id, institution_id, event_type, actor, detail)
  VALUES (v_statement.account_id, v_statement.institution_id, 'payment_recorded', v_actor,
          'Payment of K' || to_char(round(p_amount, 2), 'FM999,999,990.00') || ' from ' || v_company ||
          ' recorded against statement ' || v_statement.statement_number ||
          ' (ref ' || btrim(p_reference) || ').');

  RETURN jsonb_build_object(
    'statement', to_jsonb(v_statement),
    'payment', to_jsonb(v_payment),
    'outstanding', round(v_statement.total_amount - v_new_paid, 2)
  );
END;
$function$;

-- 14. Ageing + overview (read RPCs) ----------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.corporate_account_ageing(
  p_account_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
  v_account public.corporate_accounts%ROWTYPE;
  v_result jsonb;
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to view company balances.' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_account FROM public.corporate_accounts WHERE id = p_account_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That company account could not be found.';
  END IF;
  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(v_account.institution_id)
     AND NOT public.is_institution_staff(v_account.institution_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can view its company balances.' USING ERRCODE = '42501';
  END IF;

  -- Payments are allocated to the oldest charges first (FIFO), so each
  -- charge's unpaid remainder ages from its own charge date.
  WITH charges AS (
    SELECT id, amount, charge_date,
           sum(amount) OVER (ORDER BY charge_date, created_at, id) AS cum_total
    FROM public.corporate_charges
    WHERE account_id = p_account_id
  ),
  paid AS (
    SELECT COALESCE(sum(amount), 0) AS total_paid
    FROM public.corporate_statement_payments
    WHERE account_id = p_account_id
  ),
  alloc AS (
    SELECT c.amount,
           c.charge_date,
           GREATEST(0, LEAST(c.amount, (SELECT total_paid FROM paid) - (c.cum_total - c.amount))) AS paid_alloc
    FROM charges c
  ),
  unpaid AS (
    SELECT round(amount - paid_alloc, 2) AS owed, (current_date - charge_date) AS age_days
    FROM alloc
    WHERE round(amount - paid_alloc, 2) > 0
  )
  SELECT jsonb_build_object(
    'current', round(COALESCE(sum(owed) FILTER (WHERE age_days <= 30), 0), 2),
    'days_31_60', round(COALESCE(sum(owed) FILTER (WHERE age_days BETWEEN 31 AND 60), 0), 2),
    'days_61_90', round(COALESCE(sum(owed) FILTER (WHERE age_days BETWEEN 61 AND 90), 0), 2),
    'days_90_plus', round(COALESCE(sum(owed) FILTER (WHERE age_days > 90), 0), 2),
    'total_outstanding', round(COALESCE(sum(owed), 0), 2)
  ) INTO v_result
  FROM unpaid;

  RETURN jsonb_build_object(
    'account_id', p_account_id,
    'credit_limit', v_account.credit_limit,
    'available_credit', round(v_account.credit_limit - (v_result ->> 'total_outstanding')::numeric, 2),
    'ageing', v_result
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.corporate_accounts_overview(
  p_institution_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_actor uuid := auth.uid();
BEGIN
  IF v_actor IS NULL AND NOT public.is_service_role() THEN
    RAISE EXCEPTION 'Please sign in to view company accounts.' USING ERRCODE = '42501';
  END IF;
  IF NOT public.is_service_role()
     AND NOT public.is_institution_admin(p_institution_id)
     AND NOT public.is_institution_staff(p_institution_id, v_actor) THEN
    RAISE EXCEPTION 'Only this facility''s billing team can view its company accounts.' USING ERRCODE = '42501';
  END IF;

  RETURN COALESCE((
    SELECT jsonb_agg(row ORDER BY row ->> 'company_name')
    FROM (
      SELECT jsonb_build_object(
        'id', a.id,
        'company_name', a.company_name,
        'contact_person', a.contact_person,
        'billing_email', a.billing_email,
        'billing_phone', a.billing_phone,
        'credit_limit', a.credit_limit,
        'settlement_terms_days', a.settlement_terms_days,
        'status', a.status,
        'created_at', a.created_at,
        'outstanding', public.corporate_account_outstanding(a.id),
        'available_credit', round(a.credit_limit - public.corporate_account_outstanding(a.id), 2),
        'member_count', (SELECT count(*) FROM public.corporate_account_members m WHERE m.account_id = a.id AND m.is_active = true),
        'charge_count', (SELECT count(*) FROM public.corporate_charges c WHERE c.account_id = a.id)
      ) AS row
      FROM public.corporate_accounts a
      WHERE a.institution_id = p_institution_id
    ) s
  ), '[]'::jsonb);
END;
$function$;

-- RPC access: signed-in staff only; the functions re-check institution
-- membership themselves.
REVOKE EXECUTE ON FUNCTION public.create_corporate_account(uuid, text, text, text, text, numeric, integer) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.update_corporate_account(uuid, text, text, text, text, numeric, integer) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.set_corporate_account_status(uuid, text, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.add_corporate_member(uuid, uuid, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.set_corporate_member_active(uuid, boolean) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.post_bill_to_corporate_account(uuid, uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.generate_corporate_statement(uuid, date, date) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.issue_corporate_statement(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.record_corporate_statement_payment(uuid, numeric, text, text, date, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.corporate_account_ageing(uuid) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.corporate_accounts_overview(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_corporate_account(uuid, text, text, text, text, numeric, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.update_corporate_account(uuid, text, text, text, text, numeric, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_corporate_account_status(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.add_corporate_member(uuid, uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.set_corporate_member_active(uuid, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.post_bill_to_corporate_account(uuid, uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.generate_corporate_statement(uuid, date, date) TO authenticated;
GRANT EXECUTE ON FUNCTION public.issue_corporate_statement(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_corporate_statement_payment(uuid, numeric, text, text, date, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.corporate_account_ageing(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.corporate_accounts_overview(uuid) TO authenticated;
