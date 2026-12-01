-- Wave 2 fix (2026-12-01 swarm, agent W2-1) — clinical-access RLS.
--
-- Fixes four live-proven Wave-1 defects, minimal correct change at the
-- RLS layer in each case. No schema changes (no new tables/columns).
-- All cross-table checks live inside SECURITY DEFINER helpers
-- (can_record_vitals_for, has_care_relationship, has_role,
-- has_admin_scope); no inline EXISTS against another RLS table is added
-- to any policy.
--
-- D1 (vitals, merged A-D1 + B-D1 + C-D4 + D-D3): can_record_vitals_for()
--   admitted only nurse/registered_nurse/enrolled_nurse/midwife/doctor/
--   specialist/clinical_officer/medical_licentiate/pharmacist, and only
--   for appointments in scheduled/confirmed/in_progress/completed —
--   while every client-created appointment is born `pending`, so vitals
--   could not be recorded at check-in/triage at all.
--   Fix: extend the role list to the roles whose documented scope in
--   src/utils/provider-access-control.ts (ROLE_DATA_SCOPES) grants
--   vitals — dentist, dental_therapist (FULL_CLINICAL), physiotherapist,
--   nutritionist, optometrist, community_health_worker ("Basic vitals"),
--   medical_records_officer (FULL_CLINICAL), triage_staff ("Acuity
--   assessment") — and include `pending` in the allowed appointment
--   statuses in both appointment branches. The appointment/link gate is
--   unchanged. Pharmacist stays (pre-existing, even though its documented
--   scope says vitals:false — removing a working path is out of scope).
--   EXPLICITLY NOT ADDED, per their documented scopes (vitals:false, no
--   clinical justification to override): radiologist, radiographer,
--   occupational_therapist, psychologist, optician. (ot_staff and
--   ambulance_staff also carry vitals:true in the matrix, but they are
--   ops roles outside the Wave-1 defect scope — left unchanged; see
--   w2-1-fixes.md.)
--
-- D2 (vaccination, D-D1 HIGH): vaccination_records had NO provider SELECT
--   policy (patient-only), so the Pediatric Center vaccine list was
--   permanently empty for every provider and dose numbering always
--   computed 1 (dose = list count + 1, PediatricCenter.tsx).
--   Fix: add a provider SELECT policy mirroring the INSERT policy's
--   care-relationship exactly (has_care_relationship OR admin /
--   super_admin). Ops roles without a care relationship still see 0
--   rows — that mirrors INSERT and is the intended scope here.
--
-- D3 (prescriptions, D-D4): comprehensive_prescriptions SELECT was
--   prescriber-only, so specialist, medical_licentiate, clinical_officer
--   and dentist (all menu-promised /prescriptions) saw 0 rows.
--   Fix: add a SELECT policy for the legal prescribing professions
--   (doctor, specialist, medical_licentiate, clinical_officer, dentist —
--   the five on the /prescriptions route — PLUS optometrist, the sixth
--   legal prescriber per is_verified_prescriber, so it can reconcile
--   medication for shared patients on the same rule as the other five)
--   with a care relationship to the patient. Nurses are
--   intentionally NOT granted (rolePermissions.ts:156) and are not in
--   the role list. Patient-own and pharmacy-dispense paths untouched.
--
-- D4 (imaging reports, B-D2): imaging_results INSERT/UPDATE had no role
--   check — a radiographer filed a draft report (201).
--   Fix: INSERT requires the radiologist role AND radiologist_id =
--   auth.uid() (the client always sends its own id, Imaging.tsx:145),
--   plus the pre-existing order-belongs-to-a-staff-institution gate;
--   UPDATE requires the radiologist role for the existing row and
--   radiologist_id = auth.uid() for the new row (so one radiologist can
--   finalise a colleague's draft, with authorship moving to the editor).
--   Platform admins keep full access via has_admin_scope in both.
--   Patient final-only read untouched.

-- ── Fix 1: vitals ──────────────────────────────────────────────────────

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
          'triage_staff'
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

-- ── Fix 2: vaccination records — provider SELECT ───────────────────────

CREATE POLICY "Providers with care relationship can view vaccination records"
  ON public.vaccination_records
  FOR SELECT
  TO public
  USING (
    public.has_care_relationship(auth.uid(), patient_id)
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
    OR public.has_role(auth.uid(), 'super_admin'::public.app_role)
  );

-- ── Fix 3: prescriptions — prescribing clinicians with care relationship ─

CREATE POLICY "Prescribing clinicians with care relationship can view prescriptions"
  ON public.comprehensive_prescriptions
  FOR SELECT
  TO public
  USING (
    (
      public.has_role(auth.uid(), 'doctor'::public.app_role)
      OR public.has_role(auth.uid(), 'specialist'::public.app_role)
      OR public.has_role(auth.uid(), 'medical_licentiate'::public.app_role)
      OR public.has_role(auth.uid(), 'clinical_officer'::public.app_role)
      OR public.has_role(auth.uid(), 'dentist'::public.app_role)
      OR public.has_role(auth.uid(), 'optometrist'::public.app_role)
    )
    AND public.has_care_relationship(auth.uid(), patient_id)
  );

-- ── Fix 4: imaging reports — radiologist-only write ────────────────────

DROP POLICY IF EXISTS "Institution staff can create imaging results" ON public.imaging_results;

CREATE POLICY "Radiologists can create imaging results"
  ON public.imaging_results
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (
      order_id IN (
        SELECT o.id
        FROM public.imaging_orders o
        WHERE o.institution_id IN (
          SELECT s.institution_id
          FROM public.institution_staff s
          WHERE s.provider_id = auth.uid() AND s.is_active
        )
        OR o.institution_id IN (
          SELECT hi.id
          FROM public.healthcare_institutions hi
          WHERE hi.admin_id = auth.uid()
        )
      )
      AND public.has_role(auth.uid(), 'radiologist'::public.app_role)
      AND radiologist_id = auth.uid()
    )
    OR public.has_admin_scope(auth.uid())
  );

DROP POLICY IF EXISTS "Institution staff can update imaging results" ON public.imaging_results;

CREATE POLICY "Radiologists can update imaging results"
  ON public.imaging_results
  FOR UPDATE
  TO authenticated
  USING (
    (
      order_id IN (
        SELECT o.id
        FROM public.imaging_orders o
        WHERE o.institution_id IN (
          SELECT s.institution_id
          FROM public.institution_staff s
          WHERE s.provider_id = auth.uid() AND s.is_active
        )
        OR o.institution_id IN (
          SELECT hi.id
          FROM public.healthcare_institutions hi
          WHERE hi.admin_id = auth.uid()
        )
      )
      AND public.has_role(auth.uid(), 'radiologist'::public.app_role)
    )
    OR public.has_admin_scope(auth.uid())
  )
  WITH CHECK (
    (
      order_id IN (
        SELECT o.id
        FROM public.imaging_orders o
        WHERE o.institution_id IN (
          SELECT s.institution_id
          FROM public.institution_staff s
          WHERE s.provider_id = auth.uid() AND s.is_active
        )
        OR o.institution_id IN (
          SELECT hi.id
          FROM public.healthcare_institutions hi
          WHERE hi.admin_id = auth.uid()
        )
      )
      AND public.has_role(auth.uid(), 'radiologist'::public.app_role)
      AND radiologist_id = auth.uid()
    )
    OR public.has_admin_scope(auth.uid())
  );
