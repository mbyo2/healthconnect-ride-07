-- Security sweep 2026-11-29 — scope set_provider_suspended.
-- APPLIED LIVE 2026-11-29 via Management API; this file is the drift-rule record.
--
-- Finding (Medium): the function authorized ANY caller holding the
-- institution_admin role (5 such users live) to suspend ANY provider on the
-- platform, including providers at other institutions. Platform admins
-- (super_admin/admin) keep global scope; an institution admin may now only
-- suspend providers who are staff of an institution they head
-- (healthcare_institutions.admin_id = auth.uid()).
--
-- Proven live with QA users (2026-11-29): institution admin suspends own
-- staff provider (allowed, and unsuspend works); same admin suspending a
-- provider outside their institution (denied, 'Only administrators can
-- suspend providers'); plain user caller (denied). QA fleet purged after.

CREATE OR REPLACE FUNCTION public.set_provider_suspended(p_user_id uuid, p_suspended boolean, p_reason text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_allowed boolean;
BEGIN
  SELECT
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('super_admin', 'admin'))
    OR EXISTS (
      SELECT 1
      FROM public.institution_staff s
      JOIN public.healthcare_institutions hi ON hi.id = s.institution_id
      WHERE s.provider_id = p_user_id
        AND hi.admin_id = auth.uid()
    )
  INTO v_allowed;
  IF NOT v_allowed THEN
    RAISE EXCEPTION 'Only administrators can suspend providers';
  END IF;
  UPDATE public.profiles
  SET is_suspended = p_suspended,
      suspended_at = CASE WHEN p_suspended THEN now() ELSE NULL END,
      suspension_reason = CASE WHEN p_suspended THEN p_reason ELSE NULL END,
      updated_at = now()
  WHERE id = p_user_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Provider profile not found';
  END IF;
END;
$function$;
