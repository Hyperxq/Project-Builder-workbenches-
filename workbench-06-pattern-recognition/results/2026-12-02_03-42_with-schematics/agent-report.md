The Authors card on the Overview page now shows `<n> authors` (for example `24 authors`) below its description. It shows no number while the count loads, and the count updates when authors are created or deleted. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (29 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**What changed**
- **`use-authors.ts`**: a new `useAuthorsCount()` hook asks the authors list endpoint for a single-item page and reads only its `total`. Its cache entry sits with the other list queries, so creating or deleting an author already refreshes it.
- **`authors-count.tsx`** (new): a small component that renders `{total} authors` in muted text, or nothing until the total has loaded.
- **`src/routes/index.tsx`**: the Authors card shows that component below its description.

If loading the count fails, the card shows no number and no error message.

**Tests** (`authors-count.test.tsx`), run against the full app with the mock API:
- The card shows `24 authors`.
- While the request is held open, the description is visible and no count is shown.
- After deleting an author on the list page and going back to `/`, the card shows `23 authors`.
- After creating an author through the form and going back to `/`, it shows `25 authors`.

I wrote this by hand: the only Project Builder schematic for the Overview page adds new cards, not a number on an existing one.
