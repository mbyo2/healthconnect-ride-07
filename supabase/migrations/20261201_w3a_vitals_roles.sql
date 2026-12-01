-- Wave 3 follow-up fix (2026-12-01 swarm, agent W3) — vitals roles, final three.
--
-- Coordinator decision (2026-12-01 12:05 CAT, from W2-1 follow-ups): add
-- `health_personnel`, `ot_staff` and `ambulance_staff` to
-- can_record_vitals_for(). All three carry documented `vitals: true` in
-- src/utils/provider-access-control.ts (ROLE_DATA_SCOPES):
--   health_personnel — ...FULL_CLINICAL (generic clinical)
--   ot_staff — vitals:true, "Anesthesia safety"
--   ambulance_staff — vitals:true, "Emergency safety"
-- This is a one-role-per-line amendment to the same function W2-1 extended
-- (20261201_w2a_clinical_access_rls.sql); the appointment/link gate and the
-- 'pending' inclusion are unchanged. No policy touched.
--
-- EXPLICITLY STILL EXCLUDED, per their documented scopes (vitals:false, no
-- clinical justification to override): radiologist, radiographer,
-- occupational_therapist, psychologist, optician. They still return 403
-- live (re-proven in Wave 3).

CREATE OR REPLACE FUNCTION public.can_record_vitals_for(p_patient_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    EXISTS (
      SELECT 1 FROM public.user_roles ur
      WHERE ur.user_id = auth.uid()
        AND ur.role = ANY (ARRAY[
          'nurse','registered_nurse','enrolled_nurse','midwife',
          'doctor','specialist','clinical_officer','medical_licentiate',
          'pharmacist',
          -- Wave 2 (2026-12-01): roles whose documented scope grants vitals.
          'dentist','dental_therapist','physiotherapist','nutritionist',
          'optometrist','community_health_worker','medical_records_officer',
          'triage_staff',
          -- Wave 3 (2026-12-01): final three documented vitals:true roles.
          'health_personnel','ot_staff','ambulance_staff'
        ]::public.app_role[])
    )
    AND (
      EXISTS (
        SELECT 1 FROM public.appointments a
        WHERE a.patient_id = p_patient_id
          AND a.provider_id = auth.uid()
          -- Wave 2: 'pending' included — every client-created appointment
          -- is born pending, and vitals are taken at check-in/triage.
          AND a.status IN ('pending','scheduled','confirmed','in_progress','completed')
      )
      OR EXISTS (
        SELECT 1 FROM public.appointments a
        WHERE a.patient_id = p_patient_id
          AND a.institution_id IS NOT NULL
          AND a.status IN ('pending','scheduled','confirmed','in_progress','completed')
          AND public.is_institution_staff_member(a.institution_id)
      )
      OR EXISTS (
        SELECT 1 FROM public.patient_institution_links l
        WHERE l.patient_id = p_patient_id
          AND l.status = 'active'
          AND public.is_institution_staff_member(l.institution_id)
      )
    );
$$;

REVOKE ALL ON FUNCTION public.can_record_vitals_for(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_record_vitals_for(uuid) TO authenticated;
