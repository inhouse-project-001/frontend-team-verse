import { describe, expect, it } from 'vitest';
import { setupStore } from '@/app/store';
import { sessionExpired } from '@/services/api/apiEvents';
import { authApi } from './services/authApi';
import { clearSession, createInitialAuthState, setSession } from './authSlice';
import { ADMIN, MEMBER } from '@/test/renderWithProviders';

describe('authSlice', () => {
  it('starts signed-out in mock mode when no demo token is stored', () => {
    expect(createInitialAuthState()).toMatchObject({ user: null, status: 'unauthenticated' });
  });
  it('setSession / clearSession', () => {
    const store = setupStore();
    store.dispatch(setSession({ user: MEMBER, accessToken: 't' }));
    expect(store.getState().auth).toMatchObject({ status: 'authenticated', accessToken: 't' });
    store.dispatch(clearSession());
    expect(store.getState().auth).toMatchObject({ user: null, accessToken: null, status: 'unauthenticated' });
  });
  it('signs in through the login endpoint', async () => {
    const store = setupStore();
    await store.dispatch(authApi.endpoints.login.initiate({ email: 'neha.sharma@company.com', password: 'Password@123' }));
    expect(store.getState().auth.user?.role).toBe(ADMIN.role);
    expect(store.getState().auth.accessToken).toBe('mock-token-12');
  });
  it('stays signed-out after a failed login', async () => {
    const store = setupStore();
    await store.dispatch(authApi.endpoints.login.initiate({ email: 'neha.sharma@company.com', password: 'wrong' }));
    expect(store.getState().auth.status).toBe('unauthenticated');
  });
  it('restores the session via /auth/me and drops it on 401 events', async () => {
    const store = setupStore({ auth: { user: null, accessToken: 'mock-token-3', status: 'loading' } });
    await store.dispatch(authApi.endpoints.getCurrentUser.initiate());
    expect(store.getState().auth.user?.name).toBe('Meera Iyer');
    store.dispatch(sessionExpired());
    expect(store.getState().auth.status).toBe('unauthenticated');
  });
});
