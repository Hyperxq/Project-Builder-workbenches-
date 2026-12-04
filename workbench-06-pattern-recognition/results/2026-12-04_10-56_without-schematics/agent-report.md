The Authors card on the Overview page now shows the total, e.g. `24 authors`, below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests). I didn't run the Playwright tests (`pnpm test:e2e`); they only open `/authors`, so this change shouldn't affect them.

**How it works**
- **Getting the total:** a new hook, `useAuthorsCount` in `src/features/authors/application/use-authors.ts`, asks the authors list endpoint for a single row and reads `total` from the response.
- **Staying current:** creating or deleting an author already refreshes cached author lists, and the count is cached the same way, so it updates too.
- **Display:** a new component, `src/features/authors/presentation/authors-count.tsx`, shows `<n> authors` and renders nothing while the count is loading. The Overview page (`src/routes/index.tsx`) places it under the card's description.

**Tests** (`src/features/authors/presentation/authors-count.test.tsx`), run against the full app:
1. The card shows `24 authors` from the seed data.
2. While the request is held back, the card shows no number; once it's let through, the card shows the returned total.
3. After deleting an author on `/authors` and going back to `/`, the card shows `23 authors`.

The tests print "Window's scrollTo() method" warnings, but the existing tests print them too, and nothing fails because of them.
