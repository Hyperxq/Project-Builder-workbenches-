The Authors card on the Overview page now shows the author count (for example `24 authors`) below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (30 tests). I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists.

**How it works**
- **Getting the count:** a new `useAuthorsCount()` in `use-authors.ts` asks the authors list endpoint for one row and reads its `total`. Creating or deleting an author already refreshes the authors list data, and the count is stored with that data, so it updates too.
- **Showing it:** a new `authors-count.tsx` component shows `<n> authors` and shows nothing until the number has loaded. `src/routes/index.tsx` places it under the card's description.

**Tests** (`authors-count.test.tsx`, run through the real app):
1. The card shows `24 authors`.
2. While the count loads, the card shows no number. The test holds the server's reply back and checks the number appears once it is released.
3. After you delete an author on `/authors` and go back to the Overview, the card shows `23 authors`.

I checked the reviewed schematics first. The two that came up both add a new card or section to the Overview, not a count on the existing card, so I wrote this by hand.
