The Authors card on the Overview page now shows the total below its description (for example `24 authors`). It shows no number while the count loads, and the number changes when authors are created or deleted. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests). I didn't run `pnpm test:e2e`, which AGENTS.md lists as the fourth gate.

**What changed**
- **`use-authors.ts`**: a new `useAuthorsTotal()` hook asks the authors list endpoint for a one-row page and reads its `total`. Its cache entry sits with the other list queries, so the existing create and delete actions mark it out of date and it reloads.
- **`authors-count.tsx`** (new): shows `<n> authors` once the total arrives, and nothing before that. If the request fails it also shows nothing.
- **`src/routes/index.tsx`**: puts that component under the card description.

**Tests**: `authors-count.test.tsx` has three tests, all run through the real app against the mock API:
1. The card shows `24 authors` from the sample data.
2. While the authors request is held back, the card shows no number; once it's released, `24 authors` appears.
3. After deleting an author on `/authors` and going back to Overview, the card shows `23 authors`.

The count says "authors" even when there is only one ("1 authors"). I did this to match the count on the Authors list page.

**Project Builder**: no schematic fit this change, so I wrote the code by hand. The search suggested `default:overview-card`, but that adds a new card rather than changing an existing one, so running it would have created a second Authors card. That suggestion is worth reporting to the schematic's owner: it matched "show a count on the overview card" only because the wording overlaps.
