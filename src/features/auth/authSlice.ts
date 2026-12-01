import { createSlice, isAnyOf } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import { apiConfig } from '@/services/api/apiConfig';
import { sessionExpired } from '@/services/api/apiEvents';
import type { SessionUser } from '@/types/api';
import { authApi } from './services/authApi';
import { readMockToken } from './mockSessionStorage';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

export interface AuthState {
  user: SessionUser | null;
  /** Kept in memory only (never localStorage). Null when the backend uses httpOnly cookies. */
  accessToken: string | null;
  status: AuthStatus;
}

export const createInitialAuthState = (): AuthState => {
  const token = readMockToken();
  return {
    user: null,
    accessToken: token,
    // mock: restore only when a demo token exists; real: always ask the backend (/auth/me)
    status: apiConfig.useMock ? (token ? 'loading' : 'unauthenticated') : 'loading',
  };
};

const signedOut = (state: AuthState) => {
  state.user = null;
  state.accessToken = null;
  state.status = 'unauthenticated';
};

const authSlice = createSlice({
  name: 'auth',
  initialState: createInitialAuthState,
  reducers: {
    setSession(state, action: PayloadAction<{ user: SessionUser; accessToken: string | null }>) {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
      state.status = 'authenticated';
    },
    clearSession: signedOut,
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(authApi.endpoints.login.matchFulfilled, (state, { payload }) => {
        state.user = payload.user;
        state.accessToken = payload.accessToken;
        state.status = 'authenticated';
      })
      .addMatcher(authApi.endpoints.getCurrentUser.matchFulfilled, (state, { payload }) => {
        state.user = payload;
        state.status = 'authenticated';
      })
      .addMatcher(
        isAnyOf(
          authApi.endpoints.getCurrentUser.matchRejected,
          authApi.endpoints.logout.matchFulfilled,
          authApi.endpoints.logout.matchRejected,
          sessionExpired,
        ),
        signedOut,
      );
  },
});

export const { setSession, clearSession } = authSlice.actions;
export const authReducer = authSlice.reducer;
