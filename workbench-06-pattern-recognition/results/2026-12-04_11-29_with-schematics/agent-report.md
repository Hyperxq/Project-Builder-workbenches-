I added the Help page at `/help` and its sidebar entry. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 25 tests across 4 files.

**How:** the repo has a schematic made for this, `default:static-page`. I previewed its output first, which matched what you asked for, then ran it with slug `help`, title `Help`, icon `CircleHelp` and your paragraph. It made two changes:
- **New page** `src/routes/help.tsx`: an `h1` reading "Help" and the line "Questions about the admin? Write to support@example.com."
- **Sidebar** `src/app/shell/app-sidebar.tsx`: a `Help` entry linking to `/help` with the `CircleHelp` icon, after Overview and Authors.

**Test (written by hand, since the schematic doesn't make one):** `src/routes/-help.test.tsx` renders the real app with the same helper the Authors tests use. It checks that:
- `/help` shows the heading and the paragraph.
- The sidebar's `Help` link points to `/help` and opens the page when clicked.

The file sits next to the route. The leading `-` stops the router from treating it as a page; I checked the generated route list and only `/help` was added. Existing tests live under `src/features/`, but this page has no feature folder, so I kept the test with its route.

I didn't run `pnpm test:e2e` (AGENTS.md lists it as the fourth check) or add a browser-level test for the page.
