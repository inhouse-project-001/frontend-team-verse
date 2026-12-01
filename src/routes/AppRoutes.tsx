import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { AuthLayout } from '@/layouts/AuthLayout';
import { MainLayout } from '@/layouts/MainLayout';
import { ProtectedRoute, RoleRoute } from './ProtectedRoute';
import { pages } from './routeConfig';

/** "/" → role-based landing page (admin console for admins, home for members, login otherwise). */
function HomeRedirect() {
  const { isAuthenticated, isAdmin } = useAuth();
  return <Navigate to={!isAuthenticated ? ROUTES.login : isAdmin ? ROUTES.admin : ROUTES.home} replace />;
}

export function AppRoutes() {
  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route element={<AuthLayout />}>
          <Route path={ROUTES.login} element={<pages.Login />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route path={ROUTES.home} element={<pages.Dashboard />} />
            <Route path={ROUTES.profile} element={<pages.Profile />} />
            <Route path={`${ROUTES.profile}/:userId`} element={<pages.Profile />} />
            <Route path={ROUTES.hierarchy} element={<pages.Hierarchy />} />
            <Route path={ROUTES.teams} element={<pages.TeamsIndex />} />
            <Route path={`${ROUTES.teams}/:teamId`} element={<pages.Team />} />
            <Route element={<RoleRoute roles={['admin']} />}>
              <Route path={ROUTES.admin} element={<pages.AdminDashboard />} />
              <Route path={ROUTES.masterData} element={<pages.MasterData />} />
            </Route>
            <Route path={ROUTES.unauthorized} element={<pages.Unauthorized />} />
          </Route>
        </Route>
        <Route path="*" element={<pages.NotFound />} />
      </Routes>
    </Suspense>
  );
}
