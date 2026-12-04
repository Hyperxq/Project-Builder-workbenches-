The Authors card on the Overview page now shows the author count (for example `24 authors`) below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests). I didn't run the Playwright end-to-end tests (`pnpm test:e2e`).

**How it works**
- A new hook, `useAuthorsCount`, in `src/features/authors/application/use-authors.ts` asks the authors list endpoint for a one-row page and keeps only its `total`.
- Its cache key sits alongside the other author list queries. Creating or deleting an author already refreshes those, so the count updates with no extra code.
- In `src/routes/index.tsx`, the card shows `<n> authors` in muted text once the count arrives, and nothing while it loads.

**Tests** — in the new file `src/features/authors/presentation/authors-overview-count.test.tsx`, run through the real app against the mock API:
1. The card shows `24 authors` on load.
2. While the endpoint is held back on purpose, the card shows no number.
3. After deleting an author on `/authors` and going back to `/`, the card shows `23 authors`.

The tests find the card within the Entities section, because the sidebar also has an "Authors" link pointing to the same page.

One side effect: the card is one big link, so screen readers now announce the count as part of the link's name.

No Project Builder schematic covered changing an existing card, so I wrote this by hand.
