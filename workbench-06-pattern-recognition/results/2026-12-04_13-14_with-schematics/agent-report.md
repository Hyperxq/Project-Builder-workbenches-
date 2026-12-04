The Authors card on the Overview page now shows the author count below its description, for example `24 authors`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**How it works**
- A new component, `src/features/authors/presentation/authors-count.tsx`, gets the total from the existing authors list hook. It asks for a page size of 1, since only the total is needed.
- It renders nothing until the data arrives, so no number shows while the count loads.
- It shares the list's cache keys. Creating or deleting an author already refreshes those, so the count updates too.
- `src/routes/index.tsx` adds it under the card description, in muted grey to match the page's other secondary text.

**Tests** (`authors-count.test.tsx`), all run against the real app and mock API:
- The card shows `24 authors`.
- The card shows no number before the count loads.
- The count shows 24, then drops to `23 authors` after you open Authors from the card, delete one and go back to the Overview.

I checked the project's code generators first. The two suggested ones add a new Overview section or a new card, and neither changes an existing card, so I wrote this by hand.
