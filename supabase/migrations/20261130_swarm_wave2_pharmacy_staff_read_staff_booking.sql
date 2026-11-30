-- Wave 2 swarm fix 2026-11-30 — F1 + F2 (live-proven High defects, doc-findings.md).
-- APPLIED LIVE 2026-11-30 via Management API; this file is the drift-rule record.
-- Live schema/policies verified first (information_schema + pg_policies):
--   * pharmacy_inventory: the ONLY SELECT policy was "pharmacy_inventory_select"
--     (admin_id = auth.uid()), while INSERT/UPDATE/DELETE already allowed
--     is_institution_admin OR is_institution_staff_member — write-without-read.
--   * appointments: the ONLY INSERT policy was "Users can create appointments"
--     (auth.uid() = patient_id) — staff walk-in booking always 403'd.
--   * Both helper functions are SECURITY DEFINER with SET search_path = public
--     (is_institution_admin, is_institution_staff_member, has_admin_scope),
--     so the new predicates put NO inline cross-table EXISTS in any policy
--     (2026-09-30 RLS recursion lesson). Grants unchanged: authenticated
--     already holds SELECT/INSERT/UPDATE/DELETE on both tables, anon none.
--
-- F1: widen the pharmacy_inventory SELECT from institution-admin-only to
-- admin + active staff/personnel of that institution — exactly the scope
-- the table's own INSERT/UPDATE/DELETE policies already allow.
-- (Platform super_admin stays out, matching this table's write scope;
-- the sibling medication_inventory manager policy is the precedent if
-- platform-wide read is ever wanted — NOT added here, out of scope.)
DROP POLICY IF EXISTS "pharmacy_inventory_select" ON public.pharmacy_inventory;
CREATE POLICY "pharmacy_inventory_select" ON public.pharmacy_inventory
  FOR SELECT
  USING (
    public.is_institution_admin(pharmacy_id)
    OR public.is_institution_staff_member(pharmacy_id)
  );

-- F2: allow institution staff to book appointments for patients of their
-- own institution (walk-in booking, InstitutionAppointments handleStaffBook).
-- Patient self-booking is untouched: "Users can create appointments"
-- (auth.uid() = patient_id) stays in place. Scope mirrors the table's
-- existing SELECT/UPDATE staff policies (staff link OR institution admin
-- OR platform admin/super_admin); any active staff role may book, exactly
-- as any active staff role may already update appointments. The status
-- pin trigger (trg_appointment_status_pin_insert) still forces 'pending'
-- for every client insert — staff bookings are born pending, by design.
DROP POLICY IF EXISTS "Institution staff can book appointments for patients" ON public.appointments;
CREATE POLICY "Institution staff can book appointments for patients"
  ON public.appointments
  FOR INSERT
  WITH CHECK (
    institution_id IS NOT NULL
    AND (
      public.is_institution_staff_member(institution_id)
      OR public.is_institution_admin(institution_id)
      OR public.has_admin_scope(auth.uid())
    )
  );
