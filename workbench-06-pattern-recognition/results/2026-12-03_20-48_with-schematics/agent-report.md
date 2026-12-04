The Help page is now at `/help`, and the sidebar has a `Help` entry with the `CircleHelp` icon, after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (26 tests across 5 files).

- **Page and sidebar:** I generated both with the repo's `static-page` schematic, which matched this request exactly. It created `src/routes/help.tsx` with the `Help` heading and your paragraph word for word, and added the import and the one-line entry in `src/app/shell/app-sidebar.tsx`.
- **Test:** `src/app/help-page.test.tsx` renders the real app at `/help` and checks the heading and the paragraph. It also checks that Help is the last sidebar entry, that it links to `/help`, and that clicking it opens the page.

I put the test in `src/app/` rather than next to the route on purpose: the router treats files in `src/routes/` as pages, so a test file there could be picked up as one.

I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists for finished work. There's also no end-to-end test or accessibility scan for the new page yet.
