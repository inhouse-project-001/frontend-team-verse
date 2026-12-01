import type { Role } from '@/types/domain';
import { ROUTES } from './routes';

export interface NavItem {
  label: string;
  to: string;
  icon: 'shield' | 'home' | 'network' | 'users' | 'user';
  roles: Role[];
  end?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Admin', to: ROUTES.admin, icon: 'shield', roles: ['admin'], end: true },
  { label: 'Home', to: ROUTES.home, icon: 'home', roles: ['member', 'admin'] },
  { label: 'Hierarchy', to: ROUTES.hierarchy, icon: 'network', roles: ['member', 'admin'] },
  { label: 'Teams', to: ROUTES.teams, icon: 'users', roles: ['member', 'admin'] },
  { label: 'Profile', to: ROUTES.profile, icon: 'user', roles: ['member', 'admin'], end: true },
];
