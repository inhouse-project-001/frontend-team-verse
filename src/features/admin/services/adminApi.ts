import { baseApi } from '@/services/api/baseApi';
import type { ApiTag } from '@/services/api/apiTags';
import type { AdminDashboardData, MasterDepartmentRow, MasterDesignationRow, MasterUserRow, PersonSummary, TeamSummary } from '@/types/api';
import type { DepartmentType, Role } from '@/types/domain';

export interface CreateTeamBody { name: string; description: string; domain: string; leadId: number }
export interface CreateUserBody { employeeId: string; name: string; email: string; managerId: number | null; departmentId: number; designationId: number; role: Role }
export interface CreateDepartmentBody { code: string; name: string; type: DepartmentType; parentId: number | null; headId: number | null }
export interface CreateDesignationBody { title: string; jobFamily: string; level: string; description: string }

const PEOPLE_TAGS: ApiTag[] = ['MasterUsers', 'UserOptions', 'Hierarchy', 'Departments', 'AdminDashboard', 'Dashboard', 'Profile'];

/** Every admin-only endpoint. TODO(BACKEND): all paths below are PROPOSED and need confirmation. */
export const adminApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    // TODO(BACKEND): Expected endpoint: /admin/dashboard – GET – Expected response: AdminDashboardData
    getAdminDashboard: build.query<AdminDashboardData, void>({ query: () => '/admin/dashboard', providesTags: ['AdminDashboard'] }),
    // TODO(BACKEND): Expected endpoint: /users?status=active – GET – used by lead / manager pickers
    listActiveUsers: build.query<PersonSummary[], void>({ query: () => ({ url: '/users', params: { status: 'active' } }), providesTags: ['UserOptions'] }),

    // TODO(BACKEND): POST /admin/teams { name, description, domain, leadId } → TeamSummary (name unique among non-deleted; lead becomes a member)
    createTeam: build.mutation<TeamSummary, CreateTeamBody>({ query: (body) => ({ url: '/admin/teams', method: 'POST', body }), invalidatesTags: ['Team', 'TeamList', 'Dashboard', 'AdminDashboard'] }),
    // TODO(BACKEND): PATCH /admin/teams/{id}/lead { leadId } → TeamSummary (old lead loses module edit rights)
    changeTeamLead: build.mutation<TeamSummary, { teamId: number; leadId: number }>({ query: ({ teamId, leadId }) => ({ url: `/admin/teams/${teamId}/lead`, method: 'PATCH', body: { leadId } }), invalidatesTags: ['Team', 'TeamList', 'Dashboard'] }),
    // TODO(BACKEND): DELETE /admin/users/{id} – soft delete; 409 USER_LEADS_TEAM | USER_HEADS_DEPARTMENT | USER_HAS_REPORTS
    deleteUser: build.mutation<{ ok: boolean }, number>({ query: (id) => ({ url: `/admin/users/${id}`, method: 'DELETE' }), invalidatesTags: [...PEOPLE_TAGS, 'Team', 'TeamList', 'Requests', 'Notifications'] }),

    // TODO(BACKEND): GET /admin/master/users | /departments | /designations → Master*Row[]
    listMasterUsers: build.query<MasterUserRow[], void>({ query: () => '/admin/master/users', providesTags: ['MasterUsers'] }),
    listMasterDepartments: build.query<MasterDepartmentRow[], void>({ query: () => '/admin/master/departments', providesTags: ['MasterDepartments'] }),
    listMasterDesignations: build.query<MasterDesignationRow[], void>({ query: () => '/admin/master/designations', providesTags: ['MasterDesignations'] }),
    // TODO(BACKEND): POST /admin/master/users
    createMasterUser: build.mutation<PersonSummary, CreateUserBody>({ query: (body) => ({ url: '/admin/master/users', method: 'POST', body }), invalidatesTags: PEOPLE_TAGS }),
    // TODO(BACKEND): PATCH /admin/master/users/{id} { status?, managerId? } – validates "no cycle in manager chain"
    updateMasterUser: build.mutation<PersonSummary, { id: number; status?: 'active' | 'inactive'; managerId?: number | null }>({ query: ({ id, ...body }) => ({ url: `/admin/master/users/${id}`, method: 'PATCH', body }), invalidatesTags: PEOPLE_TAGS }),
    // TODO(BACKEND): POST /admin/master/departments
    createMasterDepartment: build.mutation<{ id: number }, CreateDepartmentBody>({ query: (body) => ({ url: '/admin/master/departments', method: 'POST', body }), invalidatesTags: ['MasterDepartments', 'Departments', 'Hierarchy'] }),
    // TODO(BACKEND): PATCH /admin/master/departments/{id} { status?, parentId? } – validates "no cycle in parent chain"
    updateMasterDepartment: build.mutation<{ id: number }, { id: number; status?: 'active' | 'inactive'; parentId?: number | null }>({ query: ({ id, ...body }) => ({ url: `/admin/master/departments/${id}`, method: 'PATCH', body }), invalidatesTags: ['MasterDepartments', 'Departments', 'Hierarchy', 'AdminDashboard'] }),
    // TODO(BACKEND): POST /admin/master/designations
    createMasterDesignation: build.mutation<{ id: number }, CreateDesignationBody>({ query: (body) => ({ url: '/admin/master/designations', method: 'POST', body }), invalidatesTags: ['MasterDesignations'] }),
    // TODO(BACKEND): DELETE /admin/master/designations/{id} – soft delete; 409 DESIGNATION_IN_USE
    deleteMasterDesignation: build.mutation<{ ok: boolean }, number>({ query: (id) => ({ url: `/admin/master/designations/${id}`, method: 'DELETE' }), invalidatesTags: ['MasterDesignations'] }),
  }),
});

export const {
  useGetAdminDashboardQuery, useListActiveUsersQuery, useCreateTeamMutation, useChangeTeamLeadMutation, useDeleteUserMutation,
  useListMasterUsersQuery, useListMasterDepartmentsQuery, useListMasterDesignationsQuery, useCreateMasterUserMutation, useUpdateMasterUserMutation,
  useCreateMasterDepartmentMutation, useUpdateMasterDepartmentMutation, useCreateMasterDesignationMutation, useDeleteMasterDesignationMutation,
} = adminApi;
