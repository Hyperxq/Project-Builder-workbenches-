The Authors card on the Overview page now shows the author count (e.g. `24 authors`) below its description, and new tests cover it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests in 5 files). I didn't run the e2e gate (`pnpm test:e2e`), which also does the accessibility scan.

**How it works**
- **Hook:** a new `useAuthorsCount()` in `src/features/authors/application/use-authors.ts` asks the authors list endpoint for one row and reads `total` from the response. Its cache key is under the authors list keys, which creating or deleting an author already refreshes, so the number updates after either.
- **Component:** a new `src/features/authors/presentation/authors-count.tsx` renders `<n> authors` and shows nothing until the total has loaded.
- **Card:** `src/routes/index.tsx` places that component in the card, right under the description.

**Tests** (`src/features/authors/presentation/authors-count.test.tsx`), run against the real app and mock API:
1. The card has no number at first, then shows `24 authors`.
2. After creating an author through the form and going back to Overview, it shows `25 authors`.
3. After deleting an author from the list and going back to Overview, it shows `23 authors`.

The first test's "no number yet" check runs right after the page renders, before the mock API has answered. That relies on the mock always replying asynchronously, which it does today.

I checked the project's reviewed code generators first. The only related one adds a new Overview card, and the Authors card already exists, so I made the change by hand.
