import type { ReactNode } from 'react';
import { useAppSelector } from '@/app/hooks';
import { FullPageSpinner } from '@/components/ui/Spinner';
import { useGetCurrentUserQuery } from '../services/authApi';

/**
 * Restores the session on first load by calling GET /auth/me.
 *  - real mode: the browser sends the httpOnly session cookie; a 401 simply means "signed out".
 *  - mock mode: only runs when a demo token was kept in sessionStorage.
 */
export function AuthBootstrap({ children }: { children: ReactNode }) {
  const status = useAppSelector((s) => s.auth.status);
  useGetCurrentUserQuery(undefined, { skip: status !== 'loading' });
  if (status === 'loading') return <FullPageSpinner />;
  return <>{children}</>;
}
