The Authors card on the Overview page now shows the total, like `24 authors`, below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests). I didn't run `pnpm test:e2e`.

**How it works**
- **Hook:** I added `useAuthorsTotal()` in `src/features/authors/application/use-authors.ts`. It asks the authors list endpoint for a single row and keeps only the `total`.
- **Live updates:** that request is filed with the other author lists, so creating or deleting an author refreshes the number automatically.
- **Display:** a small new component, `src/features/authors/presentation/authors-count.tsx`, shows `{total} authors` and nothing at all while the count loads. It's placed in the card in `src/routes/index.tsx`.

**Tests** (`authors-count.test.tsx`, run against the real app and the mock API):
1. The card shows `24 authors`.
2. No number appears before the count has loaded.
3. After deleting an author on `/authors` and going back to `/`, the card shows `23 authors`.

The tests look for the card inside the Entities section, because the sidebar also has a link called "Authors". None of the Project Builder schematics covered adding a count to an existing card, so I wrote this by hand.
