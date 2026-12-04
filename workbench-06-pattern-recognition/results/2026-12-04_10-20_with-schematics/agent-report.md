The Authors card on the Overview page now shows the total below its description, for example `24 authors`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (30 tests). I didn't run the e2e suite (`pnpm test:e2e`), so the Playwright checks and the accessibility scan on `/` haven't seen the change.

**How it works**
- A new component, `src/features/authors/presentation/authors-count.tsx`, uses the existing `useAuthorsList` hook with a page size of 1, so it fetches only the total and not the rows. It shows nothing until the count has loaded.
- The card in `src/routes/index.tsx` displays it under the description.
- Creating or deleting an author already marks the authors list data as stale, so the count refreshes after either one. I didn't need to change the data layer.

**Tests** (`authors-count.test.tsx`, run through the real app):
- The card shows `24 authors` from the seed data.
- While the request is still pending, the card has its title but no number.
- After deleting an author on `/authors` and going back to `/`, the card shows `23 authors`. The create path uses the same refresh mechanism but has no test of its own.

The test run prints jsdom warnings that `window.scrollTo` isn't implemented, probably from the page navigation in the delete test. They don't fail anything.

I wrote this by hand: none of the Project Builder schematics adds a figure to an existing card.
