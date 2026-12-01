import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { setupStore } from '@/app/store';
import type { AppStore } from '@/app/store';
import type { SessionUser } from '@/types/api';

export const MEMBER: SessionUser = { id: 3, name: 'Meera Iyer', email: 'meera.iyer@company.com', role: 'member', avatarUrl: null, designationTitle: 'Software Engineer' };
export const ADMIN: SessionUser = { id: 12, name: 'Neha Sharma', email: 'neha.sharma@company.com', role: 'admin', avatarUrl: null, designationTitle: 'HR Admin' };

/** A store whose session is already authenticated (token format = mock API token). */
export const signedInStore = (user: SessionUser = MEMBER): AppStore =>
  setupStore({ auth: { user, accessToken: `mock-token-${user.id}`, status: 'authenticated' } });

export const signedOutStore = (): AppStore => setupStore({ auth: { user: null, accessToken: null, status: 'unauthenticated' } });

export function renderWithProviders(ui: ReactElement, opts: { store?: AppStore; route?: string } = {}) {
  const store = opts.store ?? signedInStore();
  return { store, ...render(<Provider store={store}><MemoryRouter initialEntries={[opts.route ?? '/']}>{ui}</MemoryRouter></Provider>) };
}
