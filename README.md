# TeamHub – employee management & team collaboration (React frontend)

Modern, dark, colourful internal web app: directory, organisation hierarchy, teams with shared learning modules,
join requests with admin approval. Built from the TeamHub Figma file and the three diagrams (user flow, data flow, ERD).

**Stack:** React 18 · TypeScript (strict) · Vite · Redux Toolkit · RTK Query · React Router 6 · React Hook Form · Zod ·
Tailwind CSS (design tokens in `tailwind.config.ts`) · Lucide icons · Vitest + React Testing Library.

> ## ⚠️ Verification status – please read
> This project was authored in an environment **without network access**, so `npm install` could **not** be run there.
> Therefore the following were **NOT run**: `npm install`, `tsc --noEmit` against the real React/Redux types, ESLint, Prettier,
> **Vitest**, `vite build`, and any **visual comparison in a browser / with Figma**.
>
> What *was* run and passed:
> - `npm run smoke` equivalent – 35 mock-API business-rule checks executed with `tsx` (join rules, approval, guard-rails, cycles…).
> - A tree-layout sanity run with `tsx`.
> - A partial TypeScript strict check of all source and test files with the external libraries stubbed as `any`
>   (catches broken imports, wrong props between our own components, unused variables, syntax errors). Remaining
>   diagnostics were only noise caused by the stubs.
>
> **First thing to do locally:** `npm install && npm run typecheck && npm run lint && npm run test:run && npm run build`
> and send back any error output – expect a few small type/test fixes, since this code has never been compiled against the real library types.

## Quick start
```bash
npm install
cp .env.example .env     # mock API is ON by default
npm run dev              # http://localhost:5173
```
Demo logins (mock mode, password `Password@123`): `meera.iyer@company.com` (member) · `neha.sharma@company.com` (admin).

## Scripts
`dev` · `build` · `preview` · `typecheck` · `lint` · `format` · `test` / `test:run` · `smoke` (mock rules in Node via tsx)

## Environment variables
| Variable | Default | Purpose |
|---|---|---|
| `VITE_USE_MOCK_API` | `true` (also when unset) | `true` → in-browser mock API; `false` → real FastAPI via `fetchBaseQuery` |
| `VITE_API_BASE_URL` | `/api/v1` | backend base URL |
| `VITE_MOCK_LATENCY_MS` | `350` | artificial latency so loading states are visible |

## Screens (12 Figma frames → 9 routes)
See **[docs/screen-checklist.md](docs/screen-checklist.md)** for the frame-by-frame mapping, behaviours and every assumption.
Login · Member dashboard · Admin dashboard · Profile · Hierarchy (reporting + departments) · Team page · Join-request modal
(+ teams browse page and master-data page needed to complete the flows).

## Architecture in one minute
- **Server data → RTK Query only** (`src/services/api/baseApi.ts`, endpoints injected per feature in `features/*/services`).
- **Redux slices** only for `auth` (session) and `ui` (toasts). Local UI state in `useState`; forms in React Hook Form + Zod.
- **Mock API** (`src/services/mock`) is a RTK `baseQuery` that answers the *same requests* the real backend will. Swap with
  `VITE_USE_MOCK_API=false` – no UI change. UI code never imports mock data.
- **Auth:** mock token in mock mode; real mode expects an httpOnly cookie + `GET /auth/me` (not confirmed → `TODO(BACKEND)`).
- **Roles:** `member | admin`; "team lead" is per-team (`lead_id`) and comes from the API (`viewer.state`).

Details: [docs/architecture.md](docs/architecture.md) · [docs/api-contracts.md](docs/api-contracts.md) ·
[docs/component-guidelines.md](docs/component-guidelines.md) · [docs/development-guide.md](docs/development-guide.md)

## Folder structure
```
src/
  app/ · components/{ui,forms,feedback,data-display,common} · features/{auth,dashboard,profile,hierarchy,teams,requests,admin,notifications,ui,system}
  layouts/ · routes/ · services/{api,mock} · hooks/ · utils/ · constants/ · types/ · styles/ · test/
docs/  scripts/smoke-mock.ts
```

## Integrating FastAPI
1. Confirm the contracts in `docs/api-contracts.md` (all endpoints there are **proposals**).
2. `VITE_USE_MOCK_API=false`, set `VITE_API_BASE_URL`, enable CORS + credentials/cookies.
3. For each endpoint that differs edit its `query` (and `transformResponse` if the shape differs) in `features/*/services/*Api.ts`.
4. `grep -rn "TODO(BACKEND)" src` lists every integration point.

## Remaining backend dependencies / limitations
- Every endpoint, the auth/token strategy, token refresh and the `join_requests.message` column are unconfirmed.
- Avatars: backend URLs are supported (with fallback); there is no upload flow (no endpoint defined).
- Notifications are derived from join-request decisions (no notification table in the ERD).
- Footer links are placeholders. Visual parity with Figma is unverified (see top).
