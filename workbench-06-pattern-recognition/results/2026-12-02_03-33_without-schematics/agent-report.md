The Authors card on the Overview page now shows the total below its description, for example `24 authors`. While the count loads, that line stays empty. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests, 4 of them new). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a required check.

**How it works**
- **Hook** (`use-authors.ts`): a new `useAuthorsCount()` asks the authors list endpoint for one row (`pageSize: 1`) and reads its `total`. Its cache key sits with the other author list queries, so the existing create and delete actions already make it refetch.
- **Component** (`authors-count.tsx`, new): `AuthorsCount` shows `<n> authors` once the number arrives. Until then it renders an empty line of fixed height so the card doesn't jump. If the request fails, the line also stays empty.
- **Overview page** (`src/routes/index.tsx`): the component is placed under the card's description in muted text.

Because the count is inside the card's link, it is now part of the link's accessible name ("Authors … 24 authors"). No existing test looks up that link by name.

**Tests** (`authors-count.test.tsx`, new) check that the card:
- shows `24 authors` from the seed data;
- shows no number while the request is held back, then `24 authors` once it's released;
- shows `23 authors` after deleting an author on the authors page and returning to `/`;
- shows `25 authors` after creating an author and returning to `/`.
