The Authors card on the Overview page now shows the total below its description, for example `24 authors`. While the count is loading, the card shows no number. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (27 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**What changed**
- **`src/features/authors/application/use-authors.ts`**: a new `useAuthorsTotal()` hook. It asks the authors list endpoint for a single row and returns the `total`. The request uses the same cache keys as the authors list, so creating or deleting an author refreshes the count.
- **`src/routes/index.tsx`**: the Authors card calls that hook and shows `<n> authors` once the number has arrived.

**Tests**, in `src/features/authors/presentation/overview-authors-count.test.tsx`, which renders the real app against the mock API:
- The card shows no number at first, then `24 authors`.
- After deleting an author from `/authors`, going back to the Overview shows `23 authors`.

None of the Project Builder schematics fit this change, so I wrote it by hand.
