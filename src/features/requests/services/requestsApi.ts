import { baseApi } from '@/services/api/baseApi';
import type { ApiTag } from '@/services/api/apiTags';
import type { JoinRequestView } from '@/types/api';

/** A request change affects: team pages, team lists, both dashboards, the queue and notifications. */
const AFFECTED: ApiTag[] = ['Team', 'TeamList', 'Dashboard', 'AdminDashboard', 'Requests', 'Notifications', 'Profile'];

export const requestsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // TODO(BACKEND): Expected endpoint: /teams/{teamId}/join-requests – Expected method: POST
    // Expected request: { message: string } – Expected response: JoinRequestView
    // Expected errors: 409 ALREADY_MEMBER | REQUEST_PENDING | TEAM_UNAVAILABLE, 422 VALIDATION_ERROR
    createJoinRequest: build.mutation<JoinRequestView, { teamId: number; message: string }>({
      query: ({ teamId, message }) => ({ url: `/teams/${teamId}/join-requests`, method: 'POST', body: { message } }),
      invalidatesTags: AFFECTED,
    }),
    // TODO(BACKEND): Expected endpoint: /join-requests/{id}/cancel – Expected method: PATCH (requester, pending only)
    cancelJoinRequest: build.mutation<JoinRequestView, number>({
      query: (id) => ({ url: `/join-requests/${id}/cancel`, method: 'PATCH' }),
      invalidatesTags: AFFECTED,
    }),
    // TODO(BACKEND): Expected endpoint: /join-requests/{id}/decision – Expected method: POST (admin)
    // Expected request: { decision: 'approve' | 'reject', reason?: string }
    // Approve must insert the team membership in the SAME database transaction.
    decideJoinRequest: build.mutation<JoinRequestView, { id: number; decision: 'approve' | 'reject'; reason?: string }>({
      query: ({ id, ...body }) => ({ url: `/join-requests/${id}/decision`, method: 'POST', body }),
      invalidatesTags: AFFECTED,
    }),
  }),
});

export const { useCreateJoinRequestMutation, useCancelJoinRequestMutation, useDecideJoinRequestMutation } = requestsApi;
