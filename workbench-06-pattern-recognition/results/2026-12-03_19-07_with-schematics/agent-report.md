The Help page is live at `/help` and the sidebar has a Help entry linking to it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (27 tests, including the 2 new ones). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

**What I did:**
- **Page and sidebar entry:** I used the project's existing `default:static-page` schematic, after a preview showed it would do exactly what you asked. It created `src/routes/help.tsx`, with the `Help` heading and your paragraph below it. It also added the entry to `src/app/shell/app-sidebar.tsx` with the `CircleHelp` icon from `lucide-react`, after Overview and Authors.
- **Test:** none of the schematics writes a test for a page, so I wrote `src/routes/-help.test.tsx` by hand. It renders the real app and checks two things:
  - the page at `/help` shows the `Help` heading and the paragraph;
  - the sidebar's Help link points to `/help`, and clicking it opens the page.

**Where the test lives:** I put it next to the route file because the page isn't part of any `src/features/` folder, which is where the other page tests live. The leading `-` in the filename stops the router from treating it as a page. I checked that it doesn't appear in the generated list of routes.
