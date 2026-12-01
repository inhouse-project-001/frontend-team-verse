import { baseApi } from '@/services/api/baseApi';
import type { LoginRequest, LoginResponse, SessionUser } from '@/types/api';

export const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // TODO(BACKEND): Replace mock implementation with the actual API endpoint.
    // Expected endpoint: /auth/login
    // Expected method: POST
    // Expected request: LoginRequest { email, password }
    // Expected response: LoginResponse { user, accessToken | null (cookie-based) }
    login: build.mutation<LoginResponse, LoginRequest>({
      query: (body) => ({ url: '/auth/login', method: 'POST', body }),
    }),

    // TODO(BACKEND): Expected endpoint: /auth/logout – Expected method: POST – clears the session cookie.
    logout: build.mutation<{ ok: boolean }, void>({
      query: () => ({ url: '/auth/logout', method: 'POST' }),
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
        } finally {
          dispatch(baseApi.util.resetApiState()); // never keep another user's cached data
        }
      },
    }),

    // TODO(BACKEND): Expected endpoint: /auth/me – Expected method: GET – Expected response: SessionUser.
    // Also used on app start to restore a cookie-based session.
    getCurrentUser: build.query<SessionUser, void>({
      query: () => '/auth/me',
      providesTags: ['Session'],
    }),

    // TODO(BACKEND): Token refresh (POST /auth/refresh) is not implemented – add here once the
    // backend defines its token lifetime strategy, and retry 401s inside services/api/baseQuery.ts.
  }),
});

export const { useLoginMutation, useLogoutMutation, useGetCurrentUserQuery } = authApi;
