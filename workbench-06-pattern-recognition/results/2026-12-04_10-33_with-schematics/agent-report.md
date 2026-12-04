The Authors card on the Overview page now shows the author count below its description, for example `24 authors`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (27 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

- **Data:** I added a `useAuthorsCount()` hook in `src/features/authors/application/use-authors.ts`. It asks the authors list endpoint for a single row (`pageSize: 1`) and keeps only the `total`. Because it shares the cache group used by the authors list, creating or deleting an author refreshes the count automatically.
- **Card:** `src/routes/index.tsx` shows the count in muted text under the description. Until the count has loaded, nothing is shown.
- **Test:** `src/features/authors/presentation/overview-authors-count.test.tsx` runs the real app and checks three things:
  - the card shows no number while loading;
  - it then shows `24 authors`;
  - after deleting an author on `/authors` and going back to `/`, it shows `23 authors`.

None of the Project Builder schematics adds a value to an existing card, so I wrote this by hand.
