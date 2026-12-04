The Authors card on the Overview page now shows the author count below its description, for example `24 authors`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (26 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**How it works**
- **Hook:** a new `useAuthorsTotal()` in `src/features/authors/application/use-authors.ts` asks the authors list endpoint for one row and reads its `total`. It uses the same cache key family as the authors list, so creating or deleting an author refreshes the count automatically.
- **Display:** a new `AuthorsCount` component in `src/features/authors/presentation/authors-count.tsx` renders `<n> authors` in muted text and shows nothing until the count has loaded. `src/routes/index.tsx` places it under the card's description.

**Tests** (`src/features/authors/presentation/authors-count.test.tsx`)
1. Opening `/` shows no number on the card at first, then `24 authors`.
2. After deleting an author on `/authors` and going back to `/`, the card shows `23 authors`.

The tests only look inside the Entities section, because the sidebar also has an "Authors" link.

None of the Project Builder schematics fit this change, so I wrote it by hand.
