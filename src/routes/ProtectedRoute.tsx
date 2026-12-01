import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { FullPageSpinner } from '@/components/ui/Spinner';
import type { Role } from '@/types/domain';

/** Requires a signed-in user; remembers the requested URL so login can send them back. */
export function ProtectedRoute() {
  const { isAuthenticated, status } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <FullPageSpinner />;
  if (!isAuthenticated) return <Navigate to={ROUTES.login} replace state={{ from: `${location.pathname}${location.search}` }} />;
  return <Outlet />;
}

/**
 * Role-based authorization. NOTE: this only hides UI – the backend MUST enforce the same rules
 * (the mock API already answers 403 for admin endpoints).
 */
export function RoleRoute({ roles }: { roles: Role[] }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) return <Navigate to={ROUTES.unauthorized} replace />;
  return <Outlet />;
}
