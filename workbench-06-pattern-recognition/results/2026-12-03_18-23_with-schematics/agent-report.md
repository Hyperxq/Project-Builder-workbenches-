The Authors card on the Overview page now shows the count, for example `24 authors`, below its description. While the count is loading, it shows no number. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (26 tests).

**Change** (`src/routes/index.tsx`): the page gets the count from the existing authors list query (`useAuthorsList`), asking for one row per page since only the total is needed. That query is refreshed whenever an author is created or deleted, so the count changes with them.

**Tests** (`src/app/overview-page.test.tsx`), run through the real app:
- The card shows no number while loading, then shows `24 authors`.
- After deleting an author from `/authors` and going back to `/`, the card shows `23 authors`.

**Things to know:**
- **Wording:** the count always says "authors", so it would read `1 authors` when there is only one. I kept it that way because the Authors list page does the same; this could be fixed in both places if you want.
- **No schematic used:** none of the project's schematics adds a number to an existing card (`overview-card` only adds new cards), so I wrote the change by hand.
- **E2E not run:** I didn't run the fourth gate in AGENTS.md, `pnpm test:e2e`, since you only asked for the other three.
