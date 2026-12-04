The Authors card on the Overview page now shows the author count (for example `24 authors`) below its description. While the count loads, the card shows no number. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 28 tests. I didn't run the e2e suite, which AGENTS.md lists as a fourth gate.

**Changes**
- **`use-authors.ts`**: a new `useAuthorsCount()` hook asks the authors list endpoint for a single row and reads the `total` from the response. It uses the same cache key as the other author lists, so the count refreshes when an author is created or deleted.
- **`src/routes/index.tsx`**: the card shows `<n> authors` below the description once the count has loaded, and nothing before that.

**Tests** (new file `authors-overview-count.test.tsx`, run against the real app with the mocked API)
1. The card shows `24 authors`.
2. While the request is held back, the card shows no number; once it's let through, `24 authors` appears.
3. After deleting an author on `/authors` and going back to `/`, the card shows `23 authors`.

I looked through the project's schematics first. The only one that matched, `default:overview-card`, adds a new card and can't change an existing one, so I wrote this by hand.
