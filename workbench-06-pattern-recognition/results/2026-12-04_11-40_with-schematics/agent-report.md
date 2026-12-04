The Authors card on the Overview page now shows the author count (`24 authors` with the seed data) below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (29 tests, 3 of them new). I didn't run `pnpm test:e2e`, the fourth gate in AGENTS.md.

**The change** (`src/routes/index.tsx`): the card gets the total from the authors list endpoint by asking for a page of 1, since only the total is needed. It uses the same cache entry family as the Authors list, so creating or deleting an author refreshes the count automatically. While the count loads, the card shows no number.

**The test** (`src/features/authors/presentation/overview-authors-count.test.tsx`) renders the real app and checks:
1. The card shows `24 authors`.
2. While the endpoint is held back, the card shows its title but no count; once the response arrives it shows the number from that response.
3. After deleting an author on `/authors` and going back to `/`, the card shows `23 authors`.

The assertions only look inside the Entities section, because the Authors list page shows the same `N authors` text.

I put the test with the authors feature rather than in `src/routes/`, because that folder holds the app's route files and a test file there might be picked up as a route. I checked the Project Builder schematics first, but none fit: the Overview-related ones add a new card or section rather than change an existing one, so I wrote this by hand.
