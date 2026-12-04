The Authors card on the Overview page now shows the author count (for example `24 authors`) under its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (30 tests). I didn't run the e2e suite.

**How it works**
- **Getting the count:** a new `useAuthorsCount` hook in `use-authors.ts` asks the authors list endpoint for a single row and takes the `total` from the response.
- **Keeping it current:** the count is stored with the other author list results, so creating or deleting an author refreshes it automatically, the same way the list page refreshes.
- **Displaying it:** in `src/routes/index.tsx`, the line `<n> authors` appears only once the number has arrived. While it loads, the card shows no number.

**Tests** (`overview-authors-count.test.tsx`, run against the real app with the mock API):
- The card shows `24 authors`.
- No number is shown before the count loads.
- After an author is deleted on `/authors`, going back to `/` shows `23 authors`.

I didn't add a test for creating an author. It refreshes the count the same way deleting does, but that path isn't tested.

The text always says "authors", so a count of one reads `1 authors`. That matches your `<n> authors` format and the existing list page, which also shows `1 authors`.

There's a project generator (schematic) for overview cards, but a trial run showed it only adds a second, duplicate Authors card with no count, so I wrote the change by hand.
