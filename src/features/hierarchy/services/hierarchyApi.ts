import { baseApi } from '@/services/api/baseApi';
import type { DepartmentNodeDto, PersonSummary } from '@/types/api';

export const hierarchyApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // TODO(BACKEND): Replace mock implementation with the actual API endpoint.
    // Expected endpoint: /hierarchy/reporting
    // Expected method: GET
    // Expected response: PersonSummary[] – a FLAT list incl. managerId (the client builds the tree).
    getReportingPeople: build.query<PersonSummary[], void>({
      query: () => '/hierarchy/reporting',
      providesTags: ['Hierarchy'],
    }),
    // TODO(BACKEND): Expected endpoint: /hierarchy/departments – Expected method: GET
    // Expected response: DepartmentNodeDto[] – FLAT list incl. parentId, head and rolled-up headcount.
    getDepartmentNodes: build.query<DepartmentNodeDto[], void>({
      query: () => '/hierarchy/departments',
      providesTags: ['Departments'],
    }),
  }),
});

export const { useGetReportingPeopleQuery, useGetDepartmentNodesQuery } = hierarchyApi;
