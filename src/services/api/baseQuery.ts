import { fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { apiConfig } from './apiConfig';
import { sessionExpired } from './apiEvents';

type AuthSlice = { auth: { accessToken: string | null } };

/**
 * TODO(BACKEND): Authentication strategy is not confirmed yet.
 * Recommended: httpOnly, Secure, SameSite cookies set by FastAPI (credentials: 'include'),
 * so the SPA never touches the token. If the backend instead returns a bearer token, the
 * header below already attaches it from memory (Redux) – it is never written to localStorage.
 */
const realBaseQuery = fetchBaseQuery({
  baseUrl: apiConfig.baseUrl,
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as AuthSlice).auth.accessToken;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

type Query = BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError>;

/**
 * Mock mode: the in-memory API is loaded lazily (dynamic import) so it lives in its own chunk and
 * is never downloaded when VITE_USE_MOCK_API=false.
 */
const mockQuery: Query = async (args, api, extraOptions) => {
  const { mockBaseQuery } = await import('../mock/mockBaseQuery');
  return mockBaseQuery(args, api, extraOptions);
};

const rawBaseQuery: Query = apiConfig.useMock ? mockQuery : realBaseQuery;

const urlOf = (args: string | FetchArgs): string => (typeof args === 'string' ? args : args.url);

/** Base query shared by every endpoint: mock/real switch + global 401 handling. */
export const baseQueryWithAuth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  const isCredentialCheck = ['/auth/login', '/auth/me'].some((p) => urlOf(args).startsWith(p));
  if (result.error?.status === 401 && !isCredentialCheck) {
    api.dispatch(sessionExpired());
  }
  // 403 is surfaced to the caller; pages render <ErrorState> / redirect to /unauthorized.
  return result;
};
