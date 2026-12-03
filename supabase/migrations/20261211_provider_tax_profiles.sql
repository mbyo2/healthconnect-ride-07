-- ============================================================
-- Provider tax profiles — OPTIONAL ZRA Smart Invoice detail
-- capture for individual providers (CEO order 2026-12-03).
--
-- Smart Invoice stays institution-only: nothing in this
-- migration turns provider invoicing on, queues a declaration,
-- or gates any existing provider function. It simply captures,
-- in advance, the same detail set the institution device flow
-- needs (ZRA VSDC API Spec: device initialisation identifies a
-- taxpayer by TPIN + branch (BHF ID) and returns the registered
-- taxpayer name; the connection record adds legal business
-- name and authorised contacts) so that if provider invoicing
-- is ever switched on, everything required is already on file.
--
-- SENSITIVE DATA: the TPIN is stored server-side only. RLS is
-- owner-only for read AND write (no admin/platform read path —
-- stricter than the institution record, mirroring the rule
-- that device credentials are never returned to clients). The
-- audit trail records WHICH FIELDS changed, never their values,
-- so the TPIN never appears in an audit payload.
-- ============================================================

-- Helper: is this user a clinician (one of the 27 provider
-- professions)? SECURITY DEFINER so RLS policies never inline a
-- cross-table check (RLS recursion rule).
CREATE OR REPLACE FUNCTION public.is_provider_user(p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = p_user_id
      AND ur.role IN (
        'doctor', 'specialist', 'medical_licentiate', 'clinical_officer',
        'dentist', 'nurse', 'registered_nurse', 'enrolled_nurse', 'midwife',
        'radiologist', 'psychologist', 'nutritionist', 'optometrist',
        'optician', 'physiotherapist', 'occupational_therapist',
        'dental_therapist', 'traditional_practitioner', 'health_personnel',
        'pharmacist', 'pharmacy_technologist', 'radiographer',
        'pathologist', 'lab_technician', 'phlebotomist',
        'environmental_health_officer', 'community_health_worker'
      )
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_provider_user(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_provider_user(uuid) TO authenticated, service_role;

CREATE TABLE public.provider_tax_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  -- The provider's own ZRA TPIN (10 digits). Sensitive: owner-only
  -- RLS below; displayed masked in the UI; never logged.
  tpin text,
  legal_business_name text,
  taxpayer_type text,
  business_address text,
  phone text,
  email text,
  -- ZRA branch / tax office the provider is registered under
  -- (the branch name ZRA shows for the TPIN; the BHF ID itself is
  -- issued at device application time, like the device serial).
  zra_branch text,
  -- OSDC (hosted by ZRA) is the realistic default for an
  -- individual provider, mirroring the institution form's lead
  -- option; a VSDC needs a server of their own.
  controller_preference text NOT NULL DEFAULT 'osdc',
  environment_preference text NOT NULL DEFAULT 'sandbox',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT provider_tax_profiles_tpin_format
    CHECK (tpin IS NULL OR tpin ~ '^\d{10}$'),
  CONSTRAINT provider_tax_profiles_taxpayer_type_values
    CHECK (taxpayer_type IS NULL OR taxpayer_type IN
      ('individual', 'sole_trader', 'limited_company', 'partnership', 'other')),
  CONSTRAINT provider_tax_profiles_controller_values
    CHECK (controller_preference IN ('vsdc', 'osdc')),
  CONSTRAINT provider_tax_profiles_environment_values
    CHECK (environment_preference IN ('sandbox', 'production'))
);

ALTER TABLE public.provider_tax_profiles ENABLE ROW LEVEL SECURITY;

-- Owner-only: a provider reads, creates, updates and deletes ONLY
-- their own row, and only while they hold a provider role. No
-- other authenticated user — including admins — can read a TPIN.
CREATE POLICY "Providers read own tax profile"
  ON public.provider_tax_profiles FOR SELECT TO authenticated
  USING (provider_id = auth.uid());

CREATE POLICY "Providers create own tax profile"
  ON public.provider_tax_profiles FOR INSERT TO authenticated
  WITH CHECK (provider_id = auth.uid() AND public.is_provider_user(auth.uid()));

CREATE POLICY "Providers update own tax profile"
  ON public.provider_tax_profiles FOR UPDATE TO authenticated
  USING (provider_id = auth.uid())
  WITH CHECK (provider_id = auth.uid() AND public.is_provider_user(auth.uid()));

CREATE POLICY "Providers delete own tax profile"
  ON public.provider_tax_profiles FOR DELETE TO authenticated
  USING (provider_id = auth.uid());

-- This project still carries legacy default privileges that hand
-- new tables blanket grants (incl. TRUNCATE, which bypasses RLS).
-- Revoke them and grant only the scoped set (CEO grant rule,
-- 2026-10-28). Effectiveness is verified by re-reading
-- information_schema after applying — a REVOKE can be a silent
-- no-op when the grantor differs.
REVOKE ALL ON public.provider_tax_profiles FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.provider_tax_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.provider_tax_profiles TO service_role;

-- ------------------------------------------------------------
-- Audit trail: who changed their tax profile and WHEN, with the
-- NAMES of the fields that changed — never the values (the TPIN
-- must never land in an audit payload).
-- ------------------------------------------------------------
CREATE TABLE public.provider_tax_profile_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action text NOT NULL CHECK (action IN ('created', 'updated', 'deleted')),
  changed_fields text[] NOT NULL DEFAULT '{}',
  actor_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.provider_tax_profile_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Providers read own tax profile events"
  ON public.provider_tax_profile_events FOR SELECT TO authenticated
  USING (provider_id = auth.uid());

REVOKE ALL ON public.provider_tax_profile_events FROM anon, authenticated;
GRANT SELECT ON public.provider_tax_profile_events TO authenticated;
GRANT SELECT, INSERT ON public.provider_tax_profile_events TO service_role;

CREATE OR REPLACE FUNCTION public.audit_provider_tax_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_fields text[] := '{}';
  v_action text;
  v_provider uuid;
BEGIN
  IF TG_OP = 'INSERT' THEN
    v_action := 'created';
    v_provider := NEW.provider_id;
    -- Names of the fields the provider actually filled in.
    IF NEW.tpin IS NOT NULL THEN v_fields := array_append(v_fields, 'tpin'); END IF;
    IF NEW.legal_business_name IS NOT NULL THEN v_fields := array_append(v_fields, 'legal_business_name'); END IF;
    IF NEW.taxpayer_type IS NOT NULL THEN v_fields := array_append(v_fields, 'taxpayer_type'); END IF;
    IF NEW.business_address IS NOT NULL THEN v_fields := array_append(v_fields, 'business_address'); END IF;
    IF NEW.phone IS NOT NULL THEN v_fields := array_append(v_fields, 'phone'); END IF;
    IF NEW.email IS NOT NULL THEN v_fields := array_append(v_fields, 'email'); END IF;
    IF NEW.zra_branch IS NOT NULL THEN v_fields := array_append(v_fields, 'zra_branch'); END IF;
    v_fields := array_append(v_fields, 'controller_preference');
    v_fields := array_append(v_fields, 'environment_preference');
  ELSIF TG_OP = 'UPDATE' THEN
    v_action := 'updated';
    v_provider := NEW.provider_id;
    IF NEW.tpin IS DISTINCT FROM OLD.tpin THEN v_fields := array_append(v_fields, 'tpin'); END IF;
    IF NEW.legal_business_name IS DISTINCT FROM OLD.legal_business_name THEN v_fields := array_append(v_fields, 'legal_business_name'); END IF;
    IF NEW.taxpayer_type IS DISTINCT FROM OLD.taxpayer_type THEN v_fields := array_append(v_fields, 'taxpayer_type'); END IF;
    IF NEW.business_address IS DISTINCT FROM OLD.business_address THEN v_fields := array_append(v_fields, 'business_address'); END IF;
    IF NEW.phone IS DISTINCT FROM OLD.phone THEN v_fields := array_append(v_fields, 'phone'); END IF;
    IF NEW.email IS DISTINCT FROM OLD.email THEN v_fields := array_append(v_fields, 'email'); END IF;
    IF NEW.zra_branch IS DISTINCT FROM OLD.zra_branch THEN v_fields := array_append(v_fields, 'zra_branch'); END IF;
    IF NEW.controller_preference IS DISTINCT FROM OLD.controller_preference THEN v_fields := array_append(v_fields, 'controller_preference'); END IF;
    IF NEW.environment_preference IS DISTINCT FROM OLD.environment_preference THEN v_fields := array_append(v_fields, 'environment_preference'); END IF;
    -- A no-op write (e.g. re-saving identical values) is not an event.
    IF array_length(v_fields, 1) IS NULL THEN
      RETURN NEW;
    END IF;
  ELSE
    v_action := 'deleted';
    v_provider := OLD.provider_id;
  END IF;

  INSERT INTO public.provider_tax_profile_events (provider_id, action, changed_fields, actor_id)
  VALUES (v_provider, v_action, v_fields, auth.uid());
  RETURN COALESCE(NEW, OLD);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.audit_provider_tax_profile() FROM PUBLIC;

CREATE TRIGGER trg_audit_provider_tax_profile
  AFTER INSERT OR UPDATE OR DELETE ON public.provider_tax_profiles
  FOR EACH ROW EXECUTE FUNCTION public.audit_provider_tax_profile();

CREATE OR REPLACE FUNCTION public.touch_provider_tax_profile()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.touch_provider_tax_profile() FROM PUBLIC;

CREATE TRIGGER trg_touch_provider_tax_profile
  BEFORE UPDATE ON public.provider_tax_profiles
  FOR EACH ROW EXECUTE FUNCTION public.touch_provider_tax_profile();
