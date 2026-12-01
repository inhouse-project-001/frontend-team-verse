# API contracts (proposed – requires backend-team confirmation)

> **Status:** none of these endpoints exist yet. They are the contracts the frontend was built against and the
> mock API (`src/services/mock`) implements. Paths, payloads and error codes are **examples/proposals** –
> change them in the matching RTK Query endpoint (`src/features/*/services/*Api.ts`) once the FastAPI team
> decides; no UI component needs to change as long as the response shapes in `src/types/api.ts` are kept
> (or the endpoint's `transformResponse` maps to them).

Legend – Integration status: 🔶 *Proposed – mock only* · ✅ *Connected to FastAPI* (update this column as you go).

| Feature | Purpose | Method | Example endpoint | Request payload | Response | Auth | Status |
|---|---|---|---|---|---|---|---|
| Auth | Sign in | `POST` | `/api/v1/auth/login` | LoginRequest | `LoginResponse` | Public | 🔶 Proposed – mock only |
| Auth | Sign out (clear session cookie) | `POST` | `/api/v1/auth/logout` | – | `{ ok }` | Session | 🔶 Proposed – mock only |
| Auth | Restore session / current user | `GET` | `/api/v1/auth/me` | – | `SessionUser` | Session | 🔶 Proposed – mock only |
| People | Directory search / pickers (query: search, status, departmentId) | `GET` | `/api/v1/users` | – | `PersonSummary[]` | Session | 🔶 Proposed – mock only |
| Profile | Edit own About me + skills (only editable fields) | `PATCH` | `/api/v1/users/me` | { aboutMe, skills } | `UserProfile` | Session | 🔶 Proposed – mock only |
| Profile | Employee profile | `GET` | `/api/v1/users/:id` | – | `UserProfile` | Session | 🔶 Proposed – mock only |
| Hierarchy | Flat list for the reporting tree (client builds tree from managerId) | `GET` | `/api/v1/hierarchy/reporting` | – | `PersonSummary[]` | Session | 🔶 Proposed – mock only |
| Hierarchy | Flat list for the department tree (parentId, head, headcount) | `GET` | `/api/v1/hierarchy/departments` | – | `DepartmentNodeDto[]` | Session | 🔶 Proposed – mock only |
| Dashboard | Member home data | `GET` | `/api/v1/dashboard` | – | `DashboardData` | Session | 🔶 Proposed – mock only |
| Admin | Admin console data | `GET` | `/api/v1/admin/dashboard` | – | `AdminDashboardData` | Admin | 🔶 Proposed – mock only |
| Teams | Browse teams (query: search, status, domain) | `GET` | `/api/v1/teams` | – | `TeamSummary[]` | Session | 🔶 Proposed – mock only |
| Teams | Team page data | `GET` | `/api/v1/teams/:id` | – | `TeamDetail` | Session | 🔶 Proposed – mock only |
| Teams | Leave a team (soft-deletes membership; lead blocked) | `DELETE` | `/api/v1/teams/:id/membership` | – | `{ ok }` | Session | 🔶 Proposed – mock only |
| Requests | Ask to join (flow-chart rule order) | `POST` | `/api/v1/teams/:id/join-requests` | { message } | `JoinRequestView` | Session | 🔶 Proposed – mock only |
| Modules | Add learning module | `POST` | `/api/v1/teams/:id/modules` | ModuleBody | `ModuleView` | Lead / Admin | 🔶 Proposed – mock only |
| Modules | Reorder modules (full ordered id list) | `PUT` | `/api/v1/teams/:id/modules/order` | { moduleIds } | `ModuleView[]` | Lead / Admin | 🔶 Proposed – mock only |
| Modules | Edit module | `PATCH` | `/api/v1/teams/:id/modules/:moduleId` | Partial<ModuleBody> | `ModuleView` | Lead / Admin | 🔶 Proposed – mock only |
| Modules | Remove module (soft delete) | `DELETE` | `/api/v1/teams/:id/modules/:moduleId` | – | `{ ok }` | Lead / Admin | 🔶 Proposed – mock only |
| Requests | List requests (query scope=mine|pending) | `GET` | `/api/v1/join-requests` | – | `JoinRequestView[]` | Session / Admin for pending | 🔶 Proposed – mock only |
| Requests | Requester cancels a pending request | `PATCH` | `/api/v1/join-requests/:id/cancel` | – | `JoinRequestView` | Session (owner) | 🔶 Proposed – mock only |
| Requests | Approve / reject – approve inserts the membership in ONE transaction | `POST` | `/api/v1/join-requests/:id/decision` | { decision, reason? } | `JoinRequestView` | Admin | 🔶 Proposed – mock only |
| Notifications | Bell menu items | `GET` | `/api/v1/notifications` | – | `NotificationItem[]` | Session | 🔶 Proposed – mock only |
| Notifications | Mark everything read | `POST` | `/api/v1/notifications/read-all` | – | `{ ok }` | Session | 🔶 Proposed – mock only |
| Admin | Create team (lead becomes a member; name unique among non-deleted) | `POST` | `/api/v1/admin/teams` | { name, description, domain, leadId } | `TeamSummary` | Admin | 🔶 Proposed – mock only |
| Admin | Change team lead | `PATCH` | `/api/v1/admin/teams/:id/lead` | { leadId } | `TeamSummary` | Admin | 🔶 Proposed – mock only |
| Admin | Soft-delete user with guard-rails | `DELETE` | `/api/v1/admin/users/:id` | – | `{ ok }` | Admin | 🔶 Proposed – mock only |
| Master data | List users | `GET` | `/api/v1/admin/master/users` | – | `MasterUserRow[]` | Admin | 🔶 Proposed – mock only |
| Master data | Create user | `POST` | `/api/v1/admin/master/users` | { employeeId, name, email, managerId, departmentId, designationId, role } | `PersonSummary` | Admin | 🔶 Proposed – mock only |
| Master data | Activate / deactivate, change manager (cycle check) | `PATCH` | `/api/v1/admin/master/users/:id` | { status?, managerId? } | `PersonSummary` | Admin | 🔶 Proposed – mock only |
| Master data | List departments | `GET` | `/api/v1/admin/master/departments` | – | `MasterDepartmentRow[]` | Admin | 🔶 Proposed – mock only |
| Master data | Create department / division | `POST` | `/api/v1/admin/master/departments` | { code, name, type, parentId, headId } | `{ id }` | Admin | 🔶 Proposed – mock only |
| Master data | Activate / deactivate, change parent (cycle check) | `PATCH` | `/api/v1/admin/master/departments/:id` | { status?, parentId? } | `{ id }` | Admin | 🔶 Proposed – mock only |
| Master data | List designations | `GET` | `/api/v1/admin/master/designations` | – | `MasterDesignationRow[]` | Admin | 🔶 Proposed – mock only |
| Master data | Create designation | `POST` | `/api/v1/admin/master/designations` | { title, jobFamily, level, description } | `{ id }` | Admin | 🔶 Proposed – mock only |
| Master data | Soft-delete designation (blocked while in use) | `DELETE` | `/api/v1/admin/master/designations/:id` | – | `{ ok }` | Admin | 🔶 Proposed – mock only |

## Conventions the frontend assumes (confirm with the backend team)

- **Base URL:** `VITE_API_BASE_URL` (default `/api/v1`).
- **Error body:** `{ "code": "SOME_CODE", "message": "Human readable", "details": { "field": "message" } }`
  (`ApiErrorBody`). `details` keys must match form field names so errors can be shown inline.
- **Status codes:** `401` → session ended (the app signs the user out), `403` → forbidden, `404` → not found,
  `409` → business-rule conflict, `422` → validation error.
- **Business error codes used by the UI:** `INVALID_CREDENTIALS` (`details.attemptsLeft`), `ACCOUNT_INACTIVE`,
  `ALREADY_MEMBER`, `REQUEST_PENDING`, `TEAM_UNAVAILABLE`, `LEAD_CANNOT_LEAVE`, `NAME_TAKEN`,
  `USER_LEADS_TEAM`, `USER_HEADS_DEPARTMENT`, `USER_HAS_REPORTS`, `MANAGER_CYCLE`, `PARENT_CYCLE`,
  `DESIGNATION_IN_USE`, `NOT_PENDING`, `VALIDATION_ERROR`.
- **Dates:** ISO-8601 strings. **Ids:** numbers (ERD `bigint`).
- **Authentication:** recommended httpOnly cookie session (the SPA sends `credentials: 'include'`). If a bearer token is used
  instead, `LoginResponse.accessToken` is held in memory only (see `docs/architecture.md`).
- **Soft deletes:** every `deleted_at` row must be excluded from responses.
- **Schema change requested:** `join_requests.message` (text) – not in the original ERD; the Join modal sends it.
- **Transactions:** approving a request must update the request and insert the membership atomically.
- **Authorization is a backend responsibility.** Hiding admin UI is convenience only.
