The Authors card on the Overview page now shows the author count, for example `24 authors`, below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (29 tests across 5 files). I didn't run `pnpm test:e2e`, which is the fourth check AGENTS.md lists for finished work.

**What changed**
- **`src/features/authors/application/use-authors.ts`**: a new `useAuthorsCount()` hook asks the authors list endpoint for one item per page and keeps only the `total`. Creating or deleting an author already refreshes the authors list data, and the count is stored with it, so it updates without extra code.
- **`src/routes/index.tsx`**: the card shows `{n} authors` once the count arrives and shows nothing while it loads.
- **`src/routes/-index.test.tsx`** (new): four tests through the real app. They check that:
  - the card shows no number while loading, then `24 authors`;
  - the card shows the total and still links to `/authors`;
  - deleting an author drops it to `23 authors`;
  - creating one raises it to `25 authors`.

None of the project's schematics fit this change: the two closest add a new card or a new section to the Overview page, not a count on an existing card. So I wrote it by hand.
