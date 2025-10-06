# Dynamic Data Table

Single-page React + TypeScript app that fetches users from `https://jsonplaceholder.typicode.com/users` and renders a table with conditional logic per the exercise.

## Features / Requirements Coverage
- Fetch & display users (Name, Email, Company Name, City, Website)
- Email as clickable `mailto:` link
- Company icon (🌟) if company name starts with letter C (case-insensitive)
- Website link text replaced with `Visit Business Site` if URL contains `biz` (case-insensitive); otherwise original hostname shown
- City text bolded when augmented population > 10,000
- Deterministic mock population augmentation based on user id (stable across reloads)
- Loading state, empty state, and error handling (with retry)
- In-memory response caching + manual cache clear on retry
- Accessible semantics: role="status" for loading, role="alert" for errors, captioned data table, keyboard sortable headers
- Column sorting (tri‑state: ascending → descending → none) via click or Enter/Space key
- Resizable columns with drag handle + live guide line
- Polished styling (light/dark mode, CSS variables, focus outlines, hover & alt row states)
- Zero external grid dependency (pure React + CSS)

## Tech Stack
- React 18 + TypeScript
- Vite build setup
- Vitest + Testing Library (basic example tests)

## Getting Started

```bash
npm install
npm run dev
```
Visit: http://localhost:5173

### Build
```bash
npm run build
npm run preview
```

## Conditional Rendering Approach
| Column | Logic |
| ------ | ----- |
| Email | Always rendered as `<a href="mailto:email">email</a>` |
| Company | Check `/^c/i.test(company.name)`; if true append span with star emoji and accessible label/title |
| Website | If `/biz/i.test(website)` show text `Visit Business Site`; else show raw `website` string; always clickable with `http://` prefix |
| City | Augment API data with deterministic population: `5000 + (id * 7919) % 30000`; bold when `population > 10000` |

## Population Augmentation
A pure function derives a pseudo-random but deterministic population number from the user id so values are stable between reloads yet varied. This ensures some cities exceed the 10,000 bolding threshold without storing external state.

## Error Handling & Resilience
- Network failures produce a concise user-friendly message
- JSON parse errors surfaced distinctly
- Abort (unmount) is ignored gracefully
- Retry button clears cache and re-issues request
- Deterministic augmentation ensures stable UI even with caching

## Design Decisions
- Lean component structure (`App`, `UsersTable`, `services/users`)
- Deterministic population (no external state or randomness issues)
- Small in-memory cache for idempotent fetch during session
- Simple CSS (single file) + dark mode; all presentation in classes (no inline styles aside from initial removal now refactored)
- Strict TypeScript: explicit `AugmentedUser` type models transformed data
- Regex hoisted & memoized row component to minimize repeated work

## Column Interactions
Sorting: Click a header (or focus it and press Enter/Space) to cycle Asc → Desc → Unsorted. Current sort shows an arrow indicator and subtle header background.

Resizing: Hover near the right edge of a header to reveal the resize handle (wider hit target). Drag horizontally; a guide line displays the in-progress width. Minimum width enforced (60px) to preserve usability.

## Possible Enhancements (Future Work)
- Multi-column sorting (shift+click pattern)
- Column pinning / sticky first column
- Column visibility toggling & reordering (drag/drop)
- Client-side filtering & quick text search
- Density (compact / comfortable) switch
- Virtualized rows for very large datasets (react-window / react-virtualized)
- Persisted user preferences (localStorage) for widths & sort state
- Keyboard column resizing (arrow keys while on handle or header)
- Skeleton loading rows
- Extraction of cell renderers + expanded test coverage (sorting & resizing interactions)
- Data fetching library (TanStack Query) for background refresh & stale caching
- Full accessibility audit (contrast in all themes, focus ring in high contrast, resize handle ARIA live feedback)

---
Prepared for the take-home exercise.
