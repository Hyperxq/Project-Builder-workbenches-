The Authors card on the Overview page (`/`) now shows the total below its description, for example `24 authors`. While the count is loading, the card shows no number. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests). I didn't run `pnpm test:e2e`, the fourth gate in AGENTS.md.

**The change** (`src/routes/index.tsx`): the page uses the existing `useAuthorsList` hook with `pageSize: 1`, since it only needs the `total` from the authors list endpoint. Creating or deleting an author already refreshes that list data, so the count updates without any extra wiring.

**Tests** (`src/routes/-index.test.tsx`, new): they run the real app against the mock API.
- The card shows no number at first, then `24 authors`.
- After creating an author through the form and clicking Overview in the sidebar, it shows `25 authors`.
- After deleting an author from the list and clicking Overview, it shows `23 authors`.

To check that the tests catch a missing count, I temporarily changed the card to show only the number without "authors". All three tests failed, and they passed again once I put it back.

I wrote this by hand: none of the Project Builder schematics adds a count to an existing card (`overview-card` only adds a new card).
