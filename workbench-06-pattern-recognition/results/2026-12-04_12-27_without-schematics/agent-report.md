The Authors card on the Overview page now shows the author count below its description (for example `24 authors`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (30 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a required check.

**What changed:**
- **`use-authors.ts`**: a new `useAuthorsCount()` hook asks the authors list endpoint for one row and reads its `total`. It's filed under the same cache keys as the authors list, so creating or deleting an author refreshes the count automatically.
- **`authors-count.tsx`** (new): renders `<n> authors` in muted text. It renders nothing until the count arrives, so no number shows while loading.
- **`src/routes/index.tsx`**: the Authors card now shows that line under its description.

**Tests** (`authors-count.test.tsx`):
1. The Overview page shows `24 authors` inside the Authors card.
2. Open the Overview page and see `24 authors`, go to `/authors` and delete an author, then go back: the card shows `23 authors` and no longer shows `24 authors`.

There's no test for the loading state. The count arrives too quickly in tests to reliably catch the moment before it appears.
