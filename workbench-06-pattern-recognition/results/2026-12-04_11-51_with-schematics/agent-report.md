I added the Help page at `/help` and its sidebar entry, plus a test. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (25 tests in 5 files). I didn't run the e2e suite, which isn't one of your three checks.

- **Page and sidebar:** I generated both with the project's `default:static-page` schematic. I previewed what it would write first, and it matched the spec exactly:
  - `src/routes/help.tsx` shows an `h1` reading "Help" and, below it, "Questions about the admin? Write to support@example.com." It uses the existing theme colours.
  - `src/app/shell/app-sidebar.tsx` gets a `Help` entry linking to `/help` with the `CircleHelp` icon, after Overview and Authors.
- **Test:** no schematic writes page tests, so I wrote `src/app/shell/help-page.test.tsx` by hand. It loads the real app and checks two things:
  - `/help` shows the heading and the paragraph.
  - The sidebar's Help link points to `/help`, and clicking it opens the page.

I put the test in the sidebar folder rather than next to the route, because the router treats any file in `src/routes/` as a route.
