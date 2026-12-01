# Development guide

## Commands
```bash
npm install
npm run dev          # http://localhost:5173 (mock API on by default)
npm run typecheck    # tsc --noEmit (strict)
npm run lint         # ESLint
npm run format       # Prettier
npm run test:run     # Vitest (jsdom, mock API with 0 ms latency)
npm run smoke        # mock-API business rules in plain Node (tsx) – no browser needed
npm run build        # typecheck + production build
```

## Demo accounts (mock mode only)
Password for all: `Password@123`
- Member: `meera.iyer@company.com` → lands on `/home`
- Admin: `neha.sharma@company.com` → lands on `/admin` (admin console); "Home" opens the member dashboard
- Inactive (blocked): `karan.malhotra@company.com`

The login page has *Sign in as member/admin* shortcuts (mock mode only).

## Add a new feature (checklist)
1. `src/types/api.ts` – add the DTO types the API returns.
2. `features/<name>/services/<name>Api.ts` – `baseApi.injectEndpoints({...})` with `providesTags / invalidatesTags` and a `TODO(BACKEND)` block.
3. Mock: add rows to `services/mock/db/seed.ts` (if needed), a handler in `services/mock/handlers/`, and a `define(...)` line in `services/mock/router.ts`.
4. `features/<name>/components`, `pages/<Name>Page.tsx` (default export), schemas with Zod if there are forms.
5. Register the lazy page in `routes/routeConfig.ts` and the `<Route>` in `routes/AppRoutes.tsx`; add a nav item in `constants/nav.ts` if needed.
6. Document the endpoint in `docs/api-contracts.md`; add tests.

## Connect the real FastAPI backend
1. `.env`: `VITE_USE_MOCK_API=false`, `VITE_API_BASE_URL=https://…/api/v1`. Configure CORS + cookies on the backend (`SameSite`, `Secure`, `Access-Control-Allow-Credentials`).
2. Walk through `docs/api-contracts.md` with the backend team; for every endpoint that differs, edit **only** the endpoint's `query` (url/method/body) and, if the response shape differs, add `transformResponse` that returns the DTO in `src/types/api.ts`.
3. Search for `TODO(BACKEND)` – each marks a place that needs confirmation (`grep -rn "TODO(BACKEND)" src`).
4. Delete `src/services/mock` when no longer needed (nothing outside imports it except tests and the lazy demo helper).

## Testing approach
- Pure logic (tree layout, mock business rules, utils) → fast unit tests.
- Pages and dialogs are tested end-to-end against the mock API through the real store (`renderWithProviders`, `signedInStore`).
- The mock DB is reset before every test (`src/test/setup.ts`).
