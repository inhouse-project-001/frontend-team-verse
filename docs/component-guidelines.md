# Component guidelines

## Where does a component live?
- Used by **2+ features** or generic → `src/components/{ui,forms,feedback,data-display,common}`.
- Specific to one feature → `src/features/<feature>/components`.
- Do **not** abstract early: copy-paste once, extract on the third use.

## Design tokens (single source of truth)
Colours, type scale, radii, glows and gradients live in `tailwind.config.ts` and mirror the Figma variables/styles:
`bg-base | surface | surface-2 | surface-3`, `border-line`, `text-ink(-secondary|-muted)`, `accent-{blue,purple,cyan,magenta,green}`,
`status-*`, `text-{display,h1,h2,h3,body,small,label}`, `shadow-glow-*`, `bg-grad-*`. Never hard-code a hex in a component
(a few decorative tints such as `#6FA0FF` chip text come straight from Figma).

## Primitives
| Component | Notes |
|---|---|
| `Button`, `ButtonLink` | variants `primary / secondary / ghost / danger`, sizes `md / sm`, `loading`, never submits by accident (`type="button"`). |
| `Avatar` | backend `src` with initials fallback; stable colour from `seed`. |
| `StatusBadge`, `Chip` | request / team / user statuses; skill chips (tone derived from the label). |
| `Panel` | standard card; the title becomes the region's accessible name. |
| `Modal`, `ConfirmDialog` | portal, Escape/backdrop close, focus restore, scroll lock. |
| `TextField`, `TextArea`, `SelectField`, `SearchInput`, `FilterSelect`, `FilterToggle` | forwardRef → work with `register()`; show `error` with `role="alert"`. |
| `DataTable`, `BarList`, `Donut`, `Pagination` | data-driven – no fixed row counts. |
| `Skeleton`, `EmptyState`, `ErrorState`, `ToastHost` | the non-happy states. |

## Rules of thumb
1. **Props in, events out.** Components receive typed DTOs from `src/types/api.ts`; they never import mock data or `fetch`.
2. **Data fetching only in pages (or the feature component that owns the data)** via generated RTK Query hooks.
3. Every list is rendered from data with a stable `key`; never assume a count.
4. Handle `loading / error / empty` for every query; surface mutation errors with a toast or inline.
5. Keep files under ~200 lines; split a page into feature components when it grows.
6. Accessibility: label every input, `aria-expanded/pressed` for toggles, `role="alert"` for errors, focus ring is global.
7. Add a test next to the component (`Foo.test.tsx`).
