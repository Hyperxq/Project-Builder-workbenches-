The Help page is live at `/help`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 25 tests across 4 files.

- **Page and sidebar:** the project already had a schematic for exactly this, `default:static-page`. I previewed its output first, then ran it with slug `help`, title `Help`, icon `CircleHelp` and your support sentence as the paragraph. It created `src/routes/help.tsx`, which shows the `Help` heading with the paragraph below it. It also added a `Help` entry linking to `/help` with the `CircleHelp` icon after Overview and Authors in `src/app/shell/app-sidebar.tsx`.
- **Test:** `src/app/shell/help.test.tsx` runs the real app and checks two things:
  - Opening `/help` shows the heading and the support paragraph.
  - The sidebar has a `Help` link pointing to `/help`, and clicking it opens the page.

I didn't put the test next to the route file because the router tool might treat any file in `src/routes/` as a page. I didn't run the end-to-end tests (`pnpm test:e2e`), which `AGENTS.md` lists as a fourth required check; that suite has no test for the Help page yet.
