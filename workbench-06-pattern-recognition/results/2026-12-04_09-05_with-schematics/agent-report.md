There's now a Help page at `/help`, and the sidebar has a `Help` entry with the `CircleHelp` icon after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (24 tests). I didn't run `pnpm test:e2e`, the fourth check in AGENTS.md.

**How it was built:** the repo already had a `static-page` schematic for this. I previewed what it would write, checked it matched your heading and paragraph text exactly, then ran it. It created `src/routes/help.tsx` and added the one-line sidebar entry in `src/app/shell/app-sidebar.tsx`.

**Test:** the schematic doesn't generate tests, so I wrote `src/app/shell/help-page.test.tsx` by hand. It loads the real app and checks two things:
- `/help` shows the `Help` heading and the support paragraph.
- The last sidebar link is `Help`, points to `/help`, and clicking it opens the page.

I put the test outside `src/routes` because the router treats files in that folder as routes.
