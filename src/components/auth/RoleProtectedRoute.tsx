
import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useUserRoles } from '@/context/UserRolesContext';
import { UserRole } from '@/types/user';
import { getRoleLandingPage } from '@/utils/rolePermissions';
import { LoadingScreen } from '@/components/LoadingScreen';

interface RoleProtectedRouteProps {
  children: ReactNode;
  allowedRoles: UserRole[];
  fallbackPath?: string;
}

export const RoleProtectedRoute = ({ 
  children, 
  allowedRoles, 
  fallbackPath = '/login' 
}: RoleProtectedRouteProps) => {
  const { isAuthenticated, isLoading } = useAuth();
  const { hasRole, availableRoles, loading: rolesLoading, rolesResolved } = useUserRoles();
  const location = useLocation();

  // Wait for the roles fetch too: hasRole() is false until it resolves,
  // so checking early would bounce legitimate role holders on refresh.
  if (isLoading || rolesLoading || (isAuthenticated && !rolesResolved)) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated) {
    return <Navigate to={fallbackPath} state={{ from: location }} replace />;
  }

  if (!hasRole(allowedRoles)) {
    return <Navigate to={getRoleLandingPage(availableRoles)} replace />;
  }

  return <>{children}</>;
};
