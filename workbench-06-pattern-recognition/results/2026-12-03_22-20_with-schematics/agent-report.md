The Authors card on the Overview page now shows `<n> authors` (for example `24 authors`) below its description. While the count loads, no number is shown. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (27 tests). I didn't run the Playwright end-to-end suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

**How it works**
- A new `useAuthorsCount()` hook in `src/features/authors/application/use-authors.ts` asks the authors list endpoint for a single-item page and keeps only `total`.
- Its query key sits with the other author list queries. Creating or deleting an author already refreshes that group, so the count updates without extra code.
- `src/routes/index.tsx` calls the hook and shows the count only once it has a value.

**Test** (`src/app/overview-page.test.tsx`, next to the Help page test, since the Overview is also a route-level page)
1. Opening `/` shows no number on the card at first, then `24 authors` inside the card.
2. After deleting an author from the Authors list and going back to the Overview, the card shows `23 authors`.

None of the project's existing schematics adds a count to an existing card, so I wrote this by hand.
