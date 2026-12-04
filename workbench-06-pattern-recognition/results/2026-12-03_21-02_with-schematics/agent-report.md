The Authors card on the Overview page now shows the author count below its description, for example `24 authors`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests). I didn't run `pnpm test:e2e`, which AGENTS.md lists as the fourth gate.

**How it works**
- **The count:** a new `useAuthorsCount` hook in `use-authors.ts` requests a one-row page from the authors list endpoint and reads its `total`.
- **Staying current:** it uses the same cache key family as the authors list, so creating or deleting an author refreshes it automatically.
- **Display:** a small `AuthorsCount` component (`authors-count.tsx`) shows nothing until the total has loaded, then `<n> authors`. `src/routes/index.tsx` places it under the card description.

**Tests** (`authors-count.test.tsx`) cover three cases:
1. No number appears while loading, then `24 authors` from the seed data.
2. After deleting an author, the Overview shows `23 authors`.
3. After creating an author, it shows `25 authors`.

**Things to know**
- The text always ends in "authors", including `1 authors`. This matches your `<n> authors` format and the count on the Authors list page. Say if you'd like the singular handled on both.
- No Project Builder schematic fitted this change. The two suggestions either add a separate section to the Overview page or add a new card, and neither adds a count to an existing card. So I wrote the code by hand.
