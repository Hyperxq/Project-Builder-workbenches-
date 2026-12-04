The Help page is live at `/help`, and the sidebar has a new **Help** entry with the `CircleHelp` icon after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (25 tests, including 2 new ones).

- **Page and sidebar:** I generated these with the repo's `static-page` schematic. It created `src/routes/help.tsx` with the `Help` heading and your paragraph, and added the one sidebar line in `src/app/shell/app-sidebar.tsx`.
- **Test:** `src/app/help/help-page.test.tsx` renders the real app. One test checks the heading and paragraph at `/help`. The other checks that Help is the last sidebar link, points to `/help`, and opens the page when clicked. I put it outside `src/routes/` so the router doesn't treat the test file as a route.
- **Route tree:** `src/routeTree.gen.ts` is ignored by git and rebuilt by `pnpm typecheck`, so it isn't part of the change.

I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists, or add an end-to-end test for the page; there's a schematic for that (`e2e-spec`) if you want one.
