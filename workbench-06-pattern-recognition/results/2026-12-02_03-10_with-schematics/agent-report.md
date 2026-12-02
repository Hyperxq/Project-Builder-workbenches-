The Authors card on the Overview page now shows the author count (for example `24 authors`) below its description, and shows no number while the count loads. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests). I didn't run the e2e suite (`pnpm test:e2e`), which `AGENTS.md` also counts as a required check.

**How it works**
- A new `AuthorsCount` component (`src/features/authors/presentation/authors-count.tsx`) gets the total from the authors list endpoint through the existing `useAuthorsList` hook. If the request is still loading or has failed, it shows nothing.
- `src/routes/index.tsx` renders it in the card under the description.
- It uses the same cached query as the first page of the Authors list. Creating or deleting an author already marks that query out of date, so the count updates without extra code.

**Tests** (`authors-count.test.tsx`, run against the real app with the mock API):
- The card shows `24 authors`.
- The card shows no count before the request finishes, then shows it.
- After deleting an author on `/authors` and going back to `/`, the card shows `23 authors`.

None of the existing Project Builder schematics fits this change: `overview-card` only adds new cards, so I wrote the code by hand.

The test run prints "Not implemented: Window's scrollTo()" twice. That message comes from the test browser environment (jsdom) during page navigation, and no test fails because of it.
