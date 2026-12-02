The Authors card on the Overview page now shows the author count (for example `24 authors`) below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (29 tests). I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists.

**How it works**
- **The count:** a new `useAuthorsTotal()` hook in `use-authors.ts` asks the authors list endpoint for a single row and reads its `total`.
- **Keeping it current:** creating or deleting an author already refreshes the authors lists, and the count is stored as one of those lists, so it refreshes too.
- **While loading:** a new `AuthorsCount` component (`authors-count.tsx`) shows nothing until the total arrives, so the card has no number. `src/routes/index.tsx` places it in the card.

**Tests** (`authors-count.test.tsx`), all run on the real app:
1. The card shows `24 authors` from the sample data.
2. While the list request is held open, the card shows its description and no number. When the request finishes, the number appears.
3. After an author is deleted from the Authors page, going back to Overview shows `23 authors`.

The test output includes "Not implemented: Window's scrollTo()" warnings from the test environment. Those already appeared before this change.
