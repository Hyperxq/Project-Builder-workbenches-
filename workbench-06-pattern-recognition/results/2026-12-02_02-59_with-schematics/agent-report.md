The Authors card on the Overview page now shows the author count below its description, for example `24 authors`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (29 tests). I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists.

**How it works**
- **`src/features/authors/application/use-authors.ts`**: a new `useAuthorsCount()` hook asks the authors list endpoint for a single-item page and keeps only its `total`. It's filed with the other author-list queries, so creating or deleting an author refreshes the count automatically.
- **`src/routes/index.tsx`**: the card displays `<n> authors` in muted text under the description. Until the count arrives, nothing is shown.

**Tests** — new file `src/test/overview-page.test.tsx`, which runs the real app against the mock API:
1. The card shows `24 authors`, the number of authors in the sample data.
2. While the authors request is held open, the card shows no number.
3. After deleting an author on `/authors` and going back to the Overview, the card shows `23 authors`.

There's no test for the count going up after creating an author.

I wrote this by hand: the only Project Builder schematic that came up, `overview-card`, adds a whole new card rather than a count on an existing one.
