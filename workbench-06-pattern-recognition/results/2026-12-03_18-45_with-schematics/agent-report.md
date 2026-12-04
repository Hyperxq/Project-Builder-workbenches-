The Authors card on the Overview page now shows the author count as `<n> authors` (for example `24 authors`) below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (29 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md lists as a fourth gate.

**The change** (`src/routes/index.tsx`): the page gets the count from the existing authors list query, asking for a single row because it only needs the total. That query is refreshed whenever an author is created or deleted, so the count stays current. While it loads, the card shows no number.

**The test** (`src/features/authors/presentation/authors-overview-count.test.tsx`) renders the real app with the mock API and checks three things:
- the card shows `24 authors`;
- no number appears before the data arrives;
- after deleting an author on `/authors`, going back to `/` shows `23 authors`.

The test only looks inside the Overview's Entities section, because the sidebar also has an "Authors" link.

None of the project's Project Builder schematics covers adding a value to an existing card, so I wrote the change by hand.
