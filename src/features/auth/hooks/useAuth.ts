import { useAppSelector } from '@/app/hooks';

/** Read-only access to the current session. */
export const useAuth = () => {
  const user = useAppSelector((s) => s.auth.user);
  const status = useAppSelector((s) => s.auth.status);
  return {
    user,
    status,
    isAuthenticated: status === 'authenticated' && !!user,
    isAdmin: user?.role === 'admin',
  };
};
