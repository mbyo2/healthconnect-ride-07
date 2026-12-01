-- 20261201 Wave 2 agent W2-3 — governance + lab + diet (DB layer).
--
-- Fixes three live-proven Wave-1 defects (2026-12-01 swarm, origin/main d22a121a):
--   (D2)  "Admins can grant non-privileged roles" let a plain `admin` mint any
--         clinical role (doctor granted to a courier, 201, twice proven).
--         Standing rule: role management is super_admin EXCLUSIVE (CEO
--         2026-11-19 admin/super_admin split). The Oct-25 migration
--         20261025_stagec2a_b_user_roles_privileged_grants.sql deliberately
--         kept non-privileged admin grants; this migration reverses that
--         carve-out per the standing rule. Both the INSERT grant policy and
--         its DELETE twin go: an admin revoking a clinician's role is the
--         same privilege class (the Oct-25 header itself names the lockout
--         DoS). The admin/super_admin SELECT split and the super_admin
--         grant/revoke policies are untouched. The /role-management route
--         is already super_admin-only (App.tsx), so no client change is
--         needed; a plain admin attempting a grant now gets a 403 + the
--         friendly-error toast from RoleManagement.tsx.
--   (C-D3) The lab staff-enter policy's third disjunct was dead code: it
--         checked the ORDERER with has_role(), whose anti-probe guard
--         (20261115_workstream_a_has_role_oracle_guard) answers about the
--         CALLER for non-admins, so has_role(ordered_by,'doctor') was
--         always false for lab staff (403, twice repro'd in clean state).
--         New narrow helper user_is_ordering_clinician(p_user_id) answers
--         exactly one question — "is this user one of the six ordering
--         professions" — directly against user_roles, SECURITY DEFINER
--         (opaque to the RLS rewriter, same pattern as
--         lab_institution_access). It deliberately does NOT take an
--         arbitrary role argument, so it cannot be used as a general role
--         oracle; ordering-clinician status is also visible via the
--         provider directory. The rest of the policy is byte-identical to
--         live (20261025_lab_imaging_gates_package.sql), including the
--         same-institution check lab_institution_access(..., ordered_by)
--         and the order_source <> 'electronic' gate.
--   (D-D5) institution_networks was platform-admin-only
--         (has_admin_scope) while /multi-center is routed to
--         institution-admin, cxo and health-personnel, so the page rendered
--         empty and creation 403'd for its intended operators. The policy
--         is widened to the network's own operators: platform admins keep
--         full access; the headquarters institution's admin, admins of
--         member institutions, and a cxo on staff at the headquarters
--         institution can read; creation requires administering (or being
--         cxo-staff of) the headquarters institution. Companion fix:
--         institution_network_members had RLS enabled with ZERO policies
--         (deny-all), so the members list/add-member dialog could never
--         work for anyone but the service role; it gets scoped policies
--         (member institutions' admins + network operators read; network
--         HQ admins / platform admins write). No headquarters_id on
--         insert now fails closed (403) — the client is fixed in the same
--         wave to send headquarters_id (MultiCenterManagement.tsx).
--         health_personnel is NOT granted at the data layer: it is a
--         generic catch-all provider role, and network administration is
--         a leadership function; the route-vs-RLS gap for that one role
--         is recorded in w2-3-fixes.md.
--
-- No new tables, so no GRANT block is needed. New helpers mirror the
-- existing helper ACLs (EXECUTE to authenticated + service_role).
-- No inline EXISTS against other RLS tables appears in any policy below:
-- every cross-table check goes through a SECURITY DEFINER helper
-- (profiles-recursion rule, 2026-09-30).

-- ======================================================================
-- (1) D2 — role grants/revokes are super_admin-only
-- ======================================================================
DROP POLICY IF EXISTS "Admins can grant non-privileged roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can revoke non-privileged roles" ON public.user_roles;
-- Kept: "Super admins can grant any role" (INSERT), "Super admins can
-- revoke any role" (DELETE), "Admins can view all role assignments"
-- (SELECT, admin OR super_admin), "Users can view their own roles".

-- ======================================================================
-- (2) C-D3 — ordering-clinician check that can answer about the orderer
-- ======================================================================
CREATE OR REPLACE FUNCTION public.user_is_ordering_clinician(p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = p_user_id
      AND ur.role IN (
        'doctor'::public.app_role,
        'specialist'::public.app_role,
        'medical_licentiate'::public.app_role,
        'clinical_officer'::public.app_role,
        'dentist'::public.app_role,
        'radiologist'::public.app_role
      )
  );
$function$;

REVOKE ALL ON FUNCTION public.user_is_ordering_clinician(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.user_is_ordering_clinician(uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "Staff can enter lab orders for their institution" ON public.lab_tests;
CREATE POLICY "Staff can enter lab orders for their institution"
  ON public.lab_tests FOR INSERT TO authenticated
  WITH CHECK (
    entered_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.user_roles ur
       WHERE ur.user_id = auth.uid()
         AND ur.role IN ('doctor'::app_role, 'specialist'::app_role,
                         'medical_licentiate'::app_role, 'clinical_officer'::app_role,
                         'dentist'::app_role, 'radiologist'::app_role,
                         'pathologist'::app_role, 'lab_technician'::app_role,
                         'phlebotomist'::app_role)
    )
    AND public.lab_institution_access(COALESCE(institution_id, lab_id), auth.uid())
    AND (
      -- Self-entered order (the typist is the orderer).
      ordered_by = auth.uid()
      -- Paper referral from an outside clinician with no account.
      OR (ordered_by IS NULL
          AND order_source = 'external_referral'
          AND external_referrer_name IS NOT NULL
          AND btrim(external_referrer_name) <> '')
      -- Entered for a colleague: orderer must be an ordering clinician of
      -- the SAME institution, and the source must say how it arrived.
      -- (Was: six has_role(ordered_by, ...) calls — dead code, because
      -- has_role() answers about the caller for non-admins.)
      OR (ordered_by IS NOT NULL
          AND order_source <> 'electronic'
          AND public.user_is_ordering_clinician(ordered_by)
          AND public.lab_institution_access(COALESCE(institution_id, lab_id), ordered_by))
    )
  );

-- ======================================================================
-- (3) D-D5 — institution networks: HQ/member/cxo operators, not just
--     platform admins; members table gets its first policies
-- ======================================================================

-- Read access: platform admin, OR admin of the headquarters institution,
-- OR admin of any member institution, OR a cxo on staff at the HQ.
-- NOTE (statement-snapshot trap, proven 2026-12-01): this helper
-- re-looks-up the network row by id, so it must NEVER be the SELECT
-- policy of institution_networks itself — during INSERT ... RETURNING
-- the helper's query runs under the statement snapshot and cannot see
-- the just-inserted row, so every create with read-back 403s even
-- though a separate GET succeeds. The networks SELECT policy below
-- therefore evaluates the same predicate from the candidate row's own
-- columns (plus is_network_member_admin, which only touches the
-- members table). This helper stays for the MEMBERS table, whose
-- network rows always pre-exist the statement.
CREATE OR REPLACE FUNCTION public.user_can_access_network(p_network_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT public.has_admin_scope(auth.uid())
    OR EXISTS (
      SELECT 1
        FROM public.institution_networks n
        JOIN public.healthcare_institutions hi ON hi.id = n.headquarters_id
       WHERE n.id = p_network_id
         AND hi.admin_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1
        FROM public.institution_network_members m
        JOIN public.healthcare_institutions hi ON hi.id = m.institution_id
       WHERE m.network_id = p_network_id
         AND hi.admin_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1
        FROM public.institution_networks n
       WHERE n.id = p_network_id
         AND public.has_role(auth.uid(), 'cxo'::public.app_role)
         AND public.is_institution_staff_member(n.headquarters_id)
    );
$function$;

-- Write access to an existing network: platform admin or HQ admin only.
CREATE OR REPLACE FUNCTION public.user_can_admin_network(p_network_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT public.has_admin_scope(auth.uid())
    OR EXISTS (
      SELECT 1
        FROM public.institution_networks n
        JOIN public.healthcare_institutions hi ON hi.id = n.headquarters_id
       WHERE n.id = p_network_id
         AND hi.admin_id = auth.uid()
    );
$function$;

-- Creation: platform admin, OR admin of the headquarters institution,
-- OR a cxo on staff at the headquarters institution. A NULL
-- headquarters_id matches nothing, so header-less creates fail closed.
CREATE OR REPLACE FUNCTION public.user_can_create_network(p_headquarters_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT public.has_admin_scope(auth.uid())
    OR public.is_institution_admin(p_headquarters_id)
    OR (
      public.has_role(auth.uid(), 'cxo'::public.app_role)
      AND public.is_institution_staff_member(p_headquarters_id)
    );
$function$;

REVOKE ALL ON FUNCTION public.user_can_access_network(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.user_can_access_network(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.user_can_admin_network(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.user_can_admin_network(uuid) TO authenticated, service_role;
REVOKE ALL ON FUNCTION public.user_can_create_network(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.user_can_create_network(uuid) TO authenticated, service_role;

-- Member-institution admin check used by the networks SELECT policy.
-- Touches ONLY institution_network_members (+ healthcare_institutions),
-- never institution_networks itself, so it is safe under the statement
-- snapshot during INSERT ... RETURNING.
CREATE OR REPLACE FUNCTION public.is_network_member_admin(p_network_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
      FROM public.institution_network_members m
      JOIN public.healthcare_institutions hi ON hi.id = m.institution_id
     WHERE m.network_id = p_network_id
       AND hi.admin_id = auth.uid()
  );
$function$;

REVOKE ALL ON FUNCTION public.is_network_member_admin(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_network_member_admin(uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "Institution networks accessible by admins" ON public.institution_networks;
CREATE POLICY "Institution network operators can view networks"
  ON public.institution_networks FOR SELECT TO authenticated
  USING (
    -- Evaluated from the candidate row's own columns only (see the
    -- statement-snapshot note above): no re-lookup of institution_networks.
    public.has_admin_scope(auth.uid())
    OR public.is_institution_admin(headquarters_id)
    OR (
      public.has_role(auth.uid(), 'cxo'::public.app_role)
      AND public.is_institution_staff_member(headquarters_id)
    )
    OR public.is_network_member_admin(id)
  );
CREATE POLICY "Institution network operators can create networks"
  ON public.institution_networks FOR INSERT TO authenticated
  WITH CHECK (public.user_can_create_network(headquarters_id));
CREATE POLICY "Institution network admins can update networks"
  ON public.institution_networks FOR UPDATE TO authenticated
  USING (public.user_can_admin_network(id))
  WITH CHECK (public.user_can_create_network(headquarters_id));
CREATE POLICY "Institution network admins can delete networks"
  ON public.institution_networks FOR DELETE TO authenticated
  USING (public.user_can_admin_network(id));

-- institution_network_members: RLS was on with zero policies (deny-all
-- for every client role). Member institutions' own admins and network
-- operators can read; only the network's HQ admin / platform admin
-- can add, change or remove members.
CREATE POLICY "Institution network members visible to operators"
  ON public.institution_network_members FOR SELECT TO authenticated
  USING (
    public.has_admin_scope(auth.uid())
    OR public.is_institution_admin(institution_id)
    OR public.user_can_access_network(network_id)
  );
CREATE POLICY "Institution network admins can add members"
  ON public.institution_network_members FOR INSERT TO authenticated
  WITH CHECK (
    public.has_admin_scope(auth.uid())
    OR public.user_can_admin_network(network_id)
  );
CREATE POLICY "Institution network admins can update members"
  ON public.institution_network_members FOR UPDATE TO authenticated
  USING (
    public.has_admin_scope(auth.uid())
    OR public.user_can_admin_network(network_id)
  )
  WITH CHECK (
    public.has_admin_scope(auth.uid())
    OR public.user_can_admin_network(network_id)
  );
CREATE POLICY "Institution network admins can remove members"
  ON public.institution_network_members FOR DELETE TO authenticated
  USING (
    public.has_admin_scope(auth.uid())
    OR public.user_can_admin_network(network_id)
  );
