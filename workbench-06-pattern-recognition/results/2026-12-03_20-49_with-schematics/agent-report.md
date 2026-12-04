The Authors card on the Overview page now shows the author count (for example `24 authors`) below its description. While the count is loading, the card shows no number. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (29 tests), and so does `pnpm test:e2e`.

**What changed**
- **`src/features/authors/application/use-authors.ts`**: a new `useAuthorsTotal()` hook asks the authors list endpoint for a single-row page and keeps only its `total`. It's cached alongside the other author lists, and the create and delete actions already refresh those, so the count updates after either one.
- **`src/routes/index.tsx`**: the card shows `<n> authors` in muted text once the total has loaded, and nothing before that.

**Test** (`src/features/authors/presentation/overview-authors-count.test.tsx`), running against the real app and the mock API:
1. The card shows `24 authors` from the starting data.
2. While the request is held back, the card shows no number; once it's let through, `24 authors` appears.
3. Creating an author through the form brings the card to `25 authors`, and deleting one from the list brings it back to `24 authors`.

The test looks only inside the card, because the sidebar also has an "Authors" link and the list page shows its own "24 authors".

**Schematics:** none of the Project Builder schematics fit. The two suggested for the Overview page (`overview-card` and `dashboard-section`) add a new card or section; they don't add a count to an existing card. So I wrote this by hand.
