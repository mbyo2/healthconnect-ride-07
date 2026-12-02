import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUserRoles } from '@/context/UserRolesContext';
import { getRoleLandingPage } from '@/utils/rolePermissions';
import { LoadingScreen } from '@/components/LoadingScreen';
import { Button } from '@/components/ui/button';

/**
 * Redirects authenticated users to their role-specific landing page.
 * Used on the "/" route so each role auto-navigates to the right dashboard.
 *
 * Routing may only happen on a RESOLVED role set (round-2 fix,
 * 2026-12-02): a failed roles fetch leaves rolesResolved=false with an
 * empty role list, and navigating on that empty set would send staff
 * to the patient landing. While unresolved we show a plain-language
 * retry panel instead of guessing.
 */
export const RoleRedirect = () => {
  const { availableRoles, loading, rolesResolved, refreshRoles } = useUserRoles();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading || !rolesResolved) return;
    const target = getRoleLandingPage(availableRoles);
    navigate(target, { replace: true });
  }, [availableRoles, loading, rolesResolved, navigate]);

  if (!loading && !rolesResolved) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-8 text-center">
        <h2 className="text-xl font-semibold mb-2">We couldn't load your dashboard</h2>
        <p className="text-muted-foreground mb-6 max-w-md text-sm">
          Your sign-in worked, but we couldn't load your account access
          just now — this is usually a slow connection. Nothing is wrong
          with your account.
        </p>
        <Button onClick={() => refreshRoles()}>Try again</Button>
      </div>
    );
  }

  return <LoadingScreen message="Loading your dashboard..." />;
};
