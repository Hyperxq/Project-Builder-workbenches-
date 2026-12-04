The Authors card on the Overview page now shows the count below its description, for example `24 authors`. While the count loads, no number is shown. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (27 tests). I didn't run the Playwright end-to-end tests (`pnpm test:e2e`), which AGENTS.md also lists as a check.

**What changed:**
- **`src/features/authors/application/use-authors.ts`**: a new `useAuthorsCount()` hook. It asks the authors list endpoint for a single row and reads only the `total` from the response. It's stored with the other authors-list data, so creating or deleting an author refreshes it automatically.
- **`src/routes/index.tsx`**: the card shows `<n> authors` once the count arrives.
- **`src/features/authors/presentation/overview-authors-count.test.tsx`** (new) checks that:
  - the card linking to `/authors` contains `24 authors`;
  - no number is shown before the count loads;
  - after an author is deleted on the Authors page, going back to Overview shows `23 authors`.

None of the Project Builder schematics covers this change (they add cards, columns, fields and pages, not data on an existing card), so I wrote it by hand.
