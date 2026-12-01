import { createApi } from '@reduxjs/toolkit/query/react';
import { baseQueryWithAuth } from './baseQuery';
import { API_TAGS } from './apiTags';

/**
 * The single RTK Query API. Features add their endpoints with `baseApi.injectEndpoints`
 * (see features/*\/services/*Api.ts) so there is exactly one cache, one reducer and one middleware.
 */
export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAuth,
  tagTypes: [...API_TAGS],
  keepUnusedDataFor: 60,
  refetchOnReconnect: true,
  endpoints: () => ({}),
});
