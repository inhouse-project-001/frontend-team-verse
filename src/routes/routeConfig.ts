import { lazy } from 'react';

/** Route-level code splitting: each page is its own chunk. */
export const pages = {
  Login: lazy(() => import('@/features/auth/pages/LoginPage')),
  Dashboard: lazy(() => import('@/features/dashboard/pages/DashboardPage')),
  Profile: lazy(() => import('@/features/profile/pages/ProfilePage')),
  Hierarchy: lazy(() => import('@/features/hierarchy/pages/HierarchyPage')),
  TeamsIndex: lazy(() => import('@/features/teams/pages/TeamsIndexPage')),
  Team: lazy(() => import('@/features/teams/pages/TeamPage')),
  AdminDashboard: lazy(() => import('@/features/admin/pages/AdminDashboardPage')),
  MasterData: lazy(() => import('@/features/admin/pages/MasterDataPage')),
  NotFound: lazy(() => import('@/features/system/pages/NotFoundPage')),
  Unauthorized: lazy(() => import('@/features/system/pages/UnauthorizedPage')),
};
