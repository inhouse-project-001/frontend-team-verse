import { apiConfig } from '@/services/api/apiConfig';

const KEY = 'teamhub.mock.session';

/**
 * DEV/MOCK ONLY. In mock mode the fake token (`mock-token-<id>`) is kept in sessionStorage so a
 * page refresh does not log the demo user out. In real mode nothing is ever persisted by the SPA –
 * authentication is expected to be an httpOnly cookie (see docs/architecture.md).
 */
export const readMockToken = (): string | null => {
  if (!apiConfig.useMock || typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export const writeMockToken = (token: string | null): void => {
  if (!apiConfig.useMock || typeof window === 'undefined') return;
  try {
    if (token) window.sessionStorage.setItem(KEY, token);
    else window.sessionStorage.removeItem(KEY);
  } catch {
    /* storage unavailable – ignore */
  }
};
