The Authors card on the Overview page now shows the total number of authors (for example `24 authors`) below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 29 tests in 5 files. I did not run the Playwright e2e suite (`pnpm test:e2e`).

**How it works**
- A small `AuthorsCount` component (`src/features/authors/presentation/authors-count.tsx`) reads `total` from the existing authors list query. It asks for a page size of 1, since only the total is needed, not the rows.
- It shows nothing until the count has loaded. It also shows nothing if the request fails.
- Creating or deleting an author already refreshes cached author lists, so the card picks up the new total when you come back to the Overview page.
- The card in `src/routes/index.tsx` gets one added line that renders the component, so the route file stays thin.

**Tests** (`src/routes/-index.test.tsx`), all run on the real app against the mock API:
- The card shows `24 authors` below its description.
- While the count is loading, the card shows no number. The test holds the mock API's response back to check this, and the number appears once the response is sent.
- After deleting an author on `/authors` and going back to Overview, the card shows `23 authors`.
- After creating an author and going back to Overview, the card shows `25 authors`.

The text always uses "authors", so a single author shows as `1 authors`. That follows the `<n> authors` format you gave and matches the Authors list page.

I checked the Project Builder schematics first. The two closest ones add a new Overview card or a new Overview section; neither changes an existing card, so I wrote this by hand.
