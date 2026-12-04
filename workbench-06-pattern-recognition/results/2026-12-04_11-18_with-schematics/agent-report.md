I added the author count to the Authors card on the Overview page, with tests. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (5 test files, 28 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a required check.

**How it works**
- **Data:** a new hook, `useAuthorsTotal()` in `use-authors.ts`, asks the authors list endpoint for one row per page and keeps only the total. It uses the same cache key family as the authors list, so creating or deleting an author refreshes the count automatically.
- **Display:** a new `AuthorsCount` component shows `<n> authors` below the card's description. It shows nothing until the total has loaded. `src/routes/index.tsx` only gained the import and the `<AuthorsCount />` line.

**Tests** (`authors-count.test.tsx`), run through the real app against the mock server:
- The card shows `24 authors` with the default data.
- While the request is held open, the card shows its title but no number.
- After an author is deleted on `/authors`, going back to `/` shows `23 authors`.

**Project Builder:** I didn't use a schematic. The only candidate, `overview-card`, adds a new card to the Overview page, and the Authors card already exists, so it would have created a duplicate. It came up because its keywords overlap, not because it does this job.
