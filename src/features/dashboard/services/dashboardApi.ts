import { baseApi } from '@/services/api/baseApi';
import type { DashboardData } from '@/types/api';

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // TODO(BACKEND): Replace mock implementation with the actual API endpoint.
    // Expected endpoint: /dashboard
    // Expected method: GET
    // Expected request: none (the user comes from the session)
    // Expected response: DashboardData (stats, team sizes, profile strength, my teams, reporting line, my requests)
    getDashboard: build.query<DashboardData, void>({
      query: () => '/dashboard',
      providesTags: ['Dashboard'],
    }),
  }),
});

export const { useGetDashboardQuery } = dashboardApi;
