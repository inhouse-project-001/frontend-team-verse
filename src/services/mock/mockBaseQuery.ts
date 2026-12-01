import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { apiConfig } from '../api/apiConfig';
import { clone } from './mockDb';
import { dispatchMock } from './router';

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * RTK Query base query that answers from the in-memory mock API.
 * Selected in services/api/baseQuery.ts when VITE_USE_MOCK_API=true.
 * It receives the same `{ url, method, params, body }` objects the real fetchBaseQuery gets,
 * so endpoints are identical in mock and real mode.
 */
export const mockBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
) => {
  const req: FetchArgs = typeof args === 'string' ? { url: args } : args;
  if (apiConfig.mockLatencyMs > 0) await sleep(apiConfig.mockLatencyMs);

  const query: Record<string, string | undefined> = {};
  Object.entries((req.params ?? {}) as Record<string, unknown>).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query[k] = String(v);
  });
  const token = (api.getState() as { auth?: { accessToken?: string | null } }).auth?.accessToken;

  const res = dispatchMock({ method: req.method ?? 'GET', url: req.url, query, body: req.body, token });
  // Clone so RTK Query / Immer can freeze the result without freezing the mock database.
  return res.status >= 200 && res.status < 300
    ? { data: clone(res.data) }
    : { error: { status: res.status, data: clone(res.data) } as FetchBaseQueryError };
};
