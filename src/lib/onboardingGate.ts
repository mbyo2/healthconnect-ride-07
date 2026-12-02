/**
 * Patient-onboarding gate decision — the single source for App.tsx.
 *
 * The profile-setup gate is a PATIENT onboarding step. It may fire only
 * when ALL of these hold:
 *  - the signed-in user's profile is explicitly incomplete
 *    (is_profile_complete === false), and
 *  - the user's roles have been SUCCESSFULLY loaded from user_roles
 *    (not still loading, and not a failed/degraded fetch), and
 *  - the loaded roles contain no non-patient role.
 *
 * Round-2 diagnosis (2026-12-02): the previous gate trusted whatever
 * role set existed once `loading` flipped false — but the roles fetch
 * degraded to a fabricated patient-only set on any timeout/error, so a
 * multi-role staff user (patient + institution_admin + billing_staff)
 * with an incomplete patient profile was bounced to /onboarding on
 * first landing, then walked straight into the institution dashboard
 * on the second attempt once the fetch succeeded. A failed roles fetch
 * is UNKNOWN, not "patient" — this gate must wait for a resolved fetch.
 */
export interface OnboardingGateInput {
  /** profiles.is_profile_complete; undefined while the profile loads. */
  isProfileComplete: boolean | undefined;
  /** Roles fetch in flight. */
  rolesLoading: boolean;
  /** Roles fetch completed successfully at least once for this user. */
  rolesResolved: boolean;
  /** Expanded role set from user_roles (only meaningful when resolved). */
  availableRoles: readonly string[];
}

export function shouldGateToOnboarding(input: OnboardingGateInput): boolean {
  if (input.isProfileComplete !== false) return false;
  if (input.rolesLoading || !input.rolesResolved) return false;
  return !input.availableRoles.some((r) => r !== "patient");
}
