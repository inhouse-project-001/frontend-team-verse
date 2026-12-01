# Screen & feature checklist (Figma → React)

Implementation status refers to *code written*. **Nothing below has been visually compared with Figma in a browser**
(the Figma connector was rate-limited and the build environment had no network) – see README "Verification status".

| # | Figma frame | Route | Main files | Implemented behaviour |
|---|---|---|---|---|
| 1 | 01 Login | `/login` | `features/auth/pages/LoginPage`, `LoginForm` | email + password (Zod), show/hide password, loading, inline + banner errors, attempts-left, inactive account, role-based redirect, return-to URL |
| 1b | 01b Login – error state | `/login` (state) | same | wrong credentials → red fields + banner |
| 2 | 02 Dashboard – member | `/home` | `features/dashboard` | welcome banner, 4 stats, team-size bars, profile-strength donut, my teams, reporting line, my requests (+cancel), quick actions – all from `GET /dashboard` |
| 2a | 02a Admin dashboard | `/admin` | `features/admin/pages/AdminDashboardPage` | stats, approval queue (approve / reject-with-reason), admin tasks (create team, change lead, delete user with guard-rails, master data), status bars, guard-rail list, "Go to user home" |
| 3 | 03 Profile | `/profile`, `/profile/:userId` | `features/profile` | personal vs professional info, manager card, teams, skills chips, edit About me & Skills (RHF+Zod) – only for self |
| 4 | 04 Organizational hierarchy | `/hierarchy` | `features/hierarchy` | tree from flat list, curved connectors, expand/collapse per node + all, collapsed placeholder, search (reveals matches), department/level filters, active-only, selected strip, double-click/button → profile |
| 4a | 04a Data branch expanded | `/hierarchy` | same | not a separate screen – it is the expanded state of the same tree |
| 4b | 04b Departments | `/hierarchy?view=departments` | `DepartmentsView` | divisions/departments tree with heads + roll-up headcount, search, type filter, active-only |
| 5 | 05 Team page | `/teams/:teamId` | `features/teams/pages/TeamPage` | header + role-aware actions (request / pending+cancel / leave / lead notice), tabs, lead card, members (search, skill filter, sort, pagination), modules (read-only vs manage), explore other teams |
| 5+ | (browse teams) | `/teams` | `TeamsIndexPage` | search + status/domain/membership filters, team cards with request-to-join (assumption: needed for the "browse teams" step in the user flow) |
| 6 | 06 Team request modal | modal | `JoinRequestModal` | form + Zod, loading, success (+cancel), the 3 rejection states, admin-approval notice |
| 6b | 06b all states | – | – | every state is reachable through the real flow (see `JoinRequestModal.test.tsx`) |

## Assumptions & deviations (also flagged in code/docs)
- **Join-request message** (`join_requests.message`) – approved addition to the ERD.
- **"Remember me / Forgot password"** – not in the diagrams → omitted. Login is email only (as decided).
- **Lead card bio / "leading since"** – bio comes from the lead's About me; "leading since" is not in the ERD → replaced by level.
- **Hierarchy "View team" button** (Figma) has no data source (departments ≠ teams) → replaced by "Highlight <department>".
- **Hierarchy node click**: single click selects, double-click or the strip button opens the profile (Figma prototype opened the profile directly).
- **Notifications bell, `/teams` browse page, master-data page** are additions needed to avoid dead buttons / to complete the admin flows from the user-flow diagram.
- **Responsive:** nav collapses to a hamburger below `lg`; grids collapse to 1–2 columns; the hierarchy canvas scrolls horizontally; modals become bottom sheets on phones.
- Footer links are placeholders.
