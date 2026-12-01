import { baseApi } from '@/services/api/baseApi';
import type { ModuleView, TeamDetail, TeamSummary } from '@/types/api';
import type { ModuleType } from '@/types/domain';

export interface TeamListParams {
  search?: string;
  status?: string;
  domain?: string;
}
export interface ModuleBody {
  title: string;
  description: string;
  type: ModuleType;
  url: string;
}

export const teamsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // TODO(BACKEND): Replace mock implementation with the actual API endpoint.
    // Expected endpoint: /teams  – Expected method: GET – Expected request: query { search?, status?, domain? }
    // Expected response: TeamSummary[] (incl. the viewer's membership state for every team)
    listTeams: build.query<TeamSummary[], TeamListParams | void>({
      query: (params) => ({ url: '/teams', params: params ?? undefined }),
      providesTags: ['TeamList'],
    }),
    // TODO(BACKEND): Expected endpoint: /teams/{id} – Expected method: GET
    // Expected response: TeamDetail (team, lead, members, learning modules, viewer permissions)
    getTeam: build.query<TeamDetail, number>({
      query: (id) => `/teams/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Team', id }],
    }),
    // TODO(BACKEND): Expected endpoint: /teams/{id}/membership – Expected method: DELETE
    // Rule: the team lead cannot leave (409 LEAD_CANNOT_LEAVE). Soft-delete: deleted_at / deleted_by.
    leaveTeam: build.mutation<{ ok: boolean }, number>({
      query: (id) => ({ url: `/teams/${id}/membership`, method: 'DELETE' }),
      invalidatesTags: ['Team', 'TeamList', 'Dashboard', 'Profile', 'AdminDashboard'],
    }),
    // TODO(BACKEND): Expected endpoint: /teams/{id}/modules – Expected method: POST (lead or admin)
    // Expected request: ModuleBody – Expected response: ModuleView (position = next free position)
    addModule: build.mutation<ModuleView, { teamId: number; body: ModuleBody }>({
      query: ({ teamId, body }) => ({ url: `/teams/${teamId}/modules`, method: 'POST', body }),
      invalidatesTags: (_r, _e, { teamId }) => [{ type: 'Team', id: teamId }, 'TeamList', 'Dashboard', 'AdminDashboard'],
    }),
    // TODO(BACKEND): Expected endpoint: /teams/{id}/modules/{moduleId} – Expected method: PATCH (lead or admin)
    updateModule: build.mutation<ModuleView, { teamId: number; moduleId: number; body: Partial<ModuleBody> }>({
      query: ({ teamId, moduleId, body }) => ({ url: `/teams/${teamId}/modules/${moduleId}`, method: 'PATCH', body }),
      invalidatesTags: (_r, _e, { teamId }) => [{ type: 'Team', id: teamId }],
    }),
    // TODO(BACKEND): Expected endpoint: /teams/{id}/modules/{moduleId} – Expected method: DELETE (soft delete)
    removeModule: build.mutation<{ ok: boolean }, { teamId: number; moduleId: number }>({
      query: ({ teamId, moduleId }) => ({ url: `/teams/${teamId}/modules/${moduleId}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, { teamId }) => [{ type: 'Team', id: teamId }, 'TeamList', 'Dashboard', 'AdminDashboard'],
    }),
    // TODO(BACKEND): Expected endpoint: /teams/{id}/modules/order – Expected method: PUT
    // Expected request: { moduleIds: number[] } (full ordered list) – Expected response: ModuleView[]
    reorderModules: build.mutation<ModuleView[], { teamId: number; moduleIds: number[] }>({
      query: ({ teamId, moduleIds }) => ({ url: `/teams/${teamId}/modules/order`, method: 'PUT', body: { moduleIds } }),
      invalidatesTags: (_r, _e, { teamId }) => [{ type: 'Team', id: teamId }],
    }),
  }),
});

export const { useListTeamsQuery, useGetTeamQuery, useLeaveTeamMutation, useAddModuleMutation, useUpdateModuleMutation, useRemoveModuleMutation, useReorderModulesMutation } = teamsApi;
