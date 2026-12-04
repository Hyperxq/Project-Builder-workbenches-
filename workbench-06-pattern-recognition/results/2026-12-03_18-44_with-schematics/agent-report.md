The Help page is live at `/help`. It has an `h1` reading "Help" with "Questions about the admin? Write to support@example.com." below it. The sidebar now has a **Help** entry with the `CircleHelp` icon, after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 26 tests across 5 files. I didn't run the e2e tests (`pnpm test:e2e`), which AGENTS.md also lists as a required check.

**How it was built:** the project's `static-page` generator fit this task, so I ran it with slug `help`, title `Help`, icon `CircleHelp` and your paragraph. It created `src/routes/help.tsx` and added one line to the sidebar list in `src/app/shell/app-sidebar.tsx`. Before running it I previewed its output to check it.

**Test:** I wrote `src/app/help-page.test.tsx` by hand. It loads the real app and checks two things:
- At `/help`, the heading and the paragraph appear.
- Starting from `/`, the sidebar's Help link points to `/help`, and clicking it opens the page.

**For whoever maintains the generators:** the generator search said `static-page` also covers "add a page test", but its output contains no test. That was a wording match, not something the generator does, which is why I wrote the test myself. Either the generator should create a test or the search shouldn't claim it does.

`src/routeTree.gen.ts` is git-ignored and rebuilds during `pnpm typecheck`, so it isn't among the changed files.
