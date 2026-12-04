The Authors card on the Overview page now shows the author count (for example `24 authors`) below its description, with a test file covering it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**How it works:** a new `AuthorsCount` component (`src/features/authors/presentation/authors-count.tsx`) reads the `total` from the existing authors list hook. It asks for a page size of 1 because only the total is needed, and renders nothing until the data arrives. It sits under the description in `src/routes/index.tsx`. Creating or deleting an author already refreshes the authors list data, so the count updates without any extra wiring.

**Tests** (`authors-count.test.tsx`), run against the real app and mock API:
- The card shows `24 authors` from the seed data.
- No number appears while the request is held back; once it's released, `24 authors` appears.
- After creating an author through the API, the card shows `25 authors`.
- After deleting an author on `/authors` and going back to Overview, the card shows `23 authors`.

**Schematics:** I checked the Project Builder schematics first and none fitted:
- `overview-card` and `dashboard-section` add a new card or section, but the Authors card already exists.
- I did a test run of `hook-test`. It only checks that the list hook loads data, not that the card shows the count, so I wrote the code by hand.
