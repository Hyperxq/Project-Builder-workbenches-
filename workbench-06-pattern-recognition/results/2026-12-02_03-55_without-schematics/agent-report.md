The About page is live at `/about`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (43 tests). I didn't run `pnpm test:e2e`, which AGENTS.md lists as a fourth required check.

**What I added** (copying how the Help page was built):
- `src/routes/about.tsx`: the route file for `/about`.
- `src/features/about/presentation/about-page.tsx`: an `h1` reading "About" with the paragraph "This admin manages the authors of the catalogue." below it.
- `src/app/shell/app-sidebar.tsx`: an `About` sidebar entry with the `Info` icon, placed last after Overview, Authors and Help.
- `src/features/about/presentation/about-page.test.tsx`: one test checks the heading and paragraph on `/about`. The other checks that About is the last sidebar link, points to `/about`, and opens the page when clicked.

**One change outside the request:** the existing Help test checked that Help was the *last* sidebar link, so it would have failed once About was added. I changed it to find the Help link by its name instead; it still checks the link address and the click-through.

`src/routeTree.gen.ts` is rebuilt automatically during `pnpm typecheck` and now includes `/about`. Git doesn't track it, so it won't show in the commit.
