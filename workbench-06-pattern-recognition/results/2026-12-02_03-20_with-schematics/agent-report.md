The Authors card on the Overview page now shows the author count (e.g. `24 authors`) below its description, and shows no number while the count loads. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (27 tests). I didn't run `pnpm test:e2e`, the fourth check that AGENTS.md lists.

**How it works**
- **`src/features/authors/application/use-authors.ts`:** a new `useAuthorsTotal()` hook asks the authors list endpoint for one row (`pageSize: 1`) and uses only its `total`. Because it shares the cache group of the other author list queries, creating or deleting an author refreshes the count automatically.
- **`src/routes/index.tsx`:** the card uses that hook and shows `<n> authors` only once the number has arrived.

**Tests** (`src/features/authors/presentation/overview-authors-count.test.tsx`), run through the real app against the mock API:
1. The card shows `24 authors` from the seeded data.
2. With the mock endpoint held back, the card shows no number. Once it's released, the card shows `7 authors`.
3. After deleting an author on `/authors` and returning to `/`, the card shows `23 authors`.

The tests look for the card inside the Entities section because the sidebar also has an "Authors" link. The test run prints jsdom's "Not implemented: Window's scrollTo()" warning, probably from the page navigation in the third test; it doesn't fail anything.

None of the project's code generators fitted (`overview-card` only adds new cards), so I wrote this by hand.
