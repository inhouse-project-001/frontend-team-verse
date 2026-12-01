# Architecture

## Layers

```
UI (pages, components)  →  hooks / RTK Query hooks  →  RTK Query endpoints  →  baseQuery  →  real API | mock API
                                      ↘ Redux slices (auth, ui)
```

| Concern | Where | Rule |
|---|---|---|
| Server data (everything from the backend) | **RTK Query** (`src/services/api/baseApi.ts` + `features/*/services/*Api.ts`) | One `createApi`; features add endpoints with `injectEndpoints`. Components never call `fetch`. |
| Global client state | **Redux slices** – `auth` (session user + in-memory token), `ui` (toasts) | Do not copy server data into slices. |
| Component-local UI state | `useState` | Dialog open/closed, filters, expanded nodes. |
| Form state & validation | **React Hook Form + Zod** (`features/*/schemas`) | Server `details` errors are mapped onto fields (`applyServerErrors`). |
| Routing | React Router v6 (`src/routes`) | Lazy-loaded pages, `ProtectedRoute`, `RoleRoute`. |

## Feature-based structure

```
src/
  app/            store, rootReducer, typed hooks, providers
  components/     ui/ (primitives) · forms/ · feedback/ (toasts, dialogs, error boundary) · data-display/ · common/
  features/       auth · dashboard · profile · hierarchy · teams · requests · admin · notifications · ui(toasts) · system(404/403)
                  each: components/ · pages/ · services/ (RTK Query) · schemas/ · utils/ as needed
  layouts/        MainLayout (nav + footer) · AuthLayout
  routes/         AppRoutes · ProtectedRoute · routeConfig (lazy pages)
  services/api/   baseApi, baseQuery (mock/real switch + 401 handling), apiConfig, apiTags
  services/mock/  in-memory mock API (db seed, handlers, router, mockBaseQuery) – DEV ONLY
  hooks/ utils/ constants/ types/ styles/ test/
```

Dependency direction: `pages → feature components → components/ui`; features may import other features'
*services/hooks* (e.g. admin uses `teamsApi`) but never another feature's components. Nothing outside
`services/mock` imports mock data. (One deliberate exception: `DemoLoginHelper`, loaded lazily only in mock mode.)

## Mock ↔ real API switch

`VITE_USE_MOCK_API=true` makes `services/api/baseQuery.ts` use `mockBaseQuery`, which receives the exact
`{ url, method, params, body }` object `fetchBaseQuery` would, resolves it against a route table
(`services/mock/router.ts`), applies the same business rules as the backend should (`services/mock/handlers/*`)
and returns `{ data }` or `{ error: { status, data: { code, message, details } } }`.
Switching to FastAPI = set `VITE_USE_MOCK_API=false` + `VITE_API_BASE_URL`; **no component changes**. The mock
module is loaded with a dynamic `import()`, so it is a separate chunk that is never downloaded in real mode.

## Authentication & authorization

- **Mock mode:** `POST /auth/login` returns `mock-token-<userId>`. It is kept in Redux memory and mirrored to
  `sessionStorage` *only in mock mode* so a refresh keeps the demo user signed in.
- **Real mode (recommended, unconfirmed):** FastAPI sets an httpOnly + Secure + SameSite cookie; the SPA sends
  `credentials: 'include'` and restores the session with `GET /auth/me` (`AuthBootstrap`). **No token is ever written to
  `localStorage`/`sessionStorage`** outside mock mode. If the backend returns a bearer token instead, it stays in
  memory and `prepareHeaders` attaches it.
- **401** anywhere → `sessionExpired` action → auth slice signs out, the RTK Query cache is reset (no data leaks to the next user).
- **Roles:** `member | admin` (ERD). "Team lead" is *not* a role – it is `teams.lead_id`, resolved per team by the API
  (`viewer.state`, `viewer.canManageModules`). `RoleRoute` only hides UI; the backend must enforce permissions.
- **TODO(BACKEND):** token refresh (`POST /auth/refresh`) – placeholder documented in `authApi.ts`.

## Cache invalidation

Tags (`services/api/apiTags.ts`) – e.g. creating/cancelling/deciding a join request invalidates
`Team, TeamList, Dashboard, AdminDashboard, Requests, Notifications, Profile`, so every screen refetches what it shows.

## Loading / error / empty / success states

Every data screen handles all four: skeletons (`PageSkeleton`, `Skeleton`), `ErrorState` with *Try again*,
`EmptyState` with a next action, success/error toasts (`useToast`) and inline form errors. A top-level
`ErrorBoundary` wraps routed pages.

## Security notes

- No `dangerouslySetInnerHTML`; all backend text is rendered as text.
- External module links use `target="_blank" rel="noopener noreferrer"`.
- Images come from backend URLs with an initials fallback on load error (`Avatar`).
- Route-level code splitting keeps the initial bundle small.
- Footer links (Help / Privacy / Security) are placeholders – `TODO(PRODUCT)`: point to company URLs.
