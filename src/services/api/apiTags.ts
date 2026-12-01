/** Cache tags used for RTK Query invalidation. */
export const API_TAGS = [
  'Session',
  'Dashboard',
  'AdminDashboard',
  'Profile',
  'Team',
  'TeamList',
  'Requests',
  'Hierarchy',
  'Departments',
  'Notifications',
  'UserOptions',
  'MasterUsers',
  'MasterDepartments',
  'MasterDesignations',
] as const;
export type ApiTag = (typeof API_TAGS)[number];
