export const ROUTES = {
  login: '/login',
  home: '/home',
  profile: '/profile',
  profileOf: (id: number | string) => `/profile/${id}`,
  hierarchy: '/hierarchy',
  teams: '/teams',
  team: (id: number | string) => `/teams/${id}`,
  admin: '/admin',
  masterData: '/admin/master-data',
  unauthorized: '/unauthorized',
} as const;
