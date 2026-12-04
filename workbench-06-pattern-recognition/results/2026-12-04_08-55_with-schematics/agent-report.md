The Authors card on the Overview page now shows the author total (e.g. `24 authors`) below its description, and I added a test for it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (27 tests). I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists.

**The change** (`src/routes/index.tsx`): the page now calls the existing authors list hook, asking for a page of just one row since only the total is needed. The number shows in small muted text below the description. While it loads, that line is empty.

The count updates on its own when authors change. Creating or deleting an author already marks the authors lists as out of date, and that includes this request, so the card fetches the new total.

**The test** (`src/features/overview/presentation/overview-page.test.tsx`) loads the real app at `/` against the mock API and checks:
- the card shows no number while loading, then `24 authors`;
- after deleting an author from the Authors list and going back to Overview, the card shows `23 authors`.

The test looks for the card only inside the Entities section, because the sidebar also has an "Authors" link.

None of the workspace's Project Builder schematics fit this change: they add new overview cards or hooks, not a count on an existing card. So I wrote the code by hand.
