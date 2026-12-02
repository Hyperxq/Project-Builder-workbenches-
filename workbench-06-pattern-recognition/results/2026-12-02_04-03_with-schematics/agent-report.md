The Authors card on the Overview page now shows the total, for example `24 authors`, below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (26 tests). I didn't run the end-to-end tests (`pnpm test:e2e`), which `AGENTS.md` also lists as a check.

**How it works:**
- I added a `useAuthorsCount()` hook in `src/features/authors/application/use-authors.ts`. It asks the authors list endpoint for one row and uses the `total` it returns.
- The count is stored with the authors list data, so creating or deleting an author refreshes it the same way it refreshes the list.
- In `src/routes/index.tsx`, the card shows `<n> authors` only once the total has loaded, so nothing appears while it loads.

**Tests** (new file `src/app/overview-page.test.tsx`), run through the real app against the mock API:
1. The card shows no number at first, then shows `24 authors`.
2. After deleting an author from the Authors list and going back to Overview through the sidebar, the card shows `23 authors`.

None of the project's code generators covered changing an existing card, so I wrote this by hand.
