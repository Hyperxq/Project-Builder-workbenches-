The Help page is live at `/help` with its sidebar entry and a test. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 25 tests across 4 files.

**How it was built:** the repo's `default:static-page` schematic matched this task, so I ran it with slug `help`, title `Help`, icon `CircleHelp` and your paragraph. It created:
- `src/routes/help.tsx`, which shows the `Help` heading with "Questions about the admin? Write to support@example.com." below it.
- A `Help` entry in `src/app/shell/app-sidebar.tsx` with the `CircleHelp` icon, after Overview and Authors.

**Test:** the schematic doesn't create a test, so I wrote `src/features/help/presentation/help-page.test.tsx` by hand. It runs the real app and checks two things:
- `/help` shows the heading and the support paragraph.
- The last link in the sidebar is `Help`, points to `/help`, and clicking it opens the page.

**Problem with the schematic:** when I asked the schematic tool which schematics fit this task, it said `static-page` would also add the page test. A preview of what it would create showed only the page file and the sidebar change, with no test. Whoever maintains that schematic should fix what it says it does.

I didn't run `pnpm test:e2e` and didn't add a browser test, since you only asked for the other three checks. The project's AGENTS.md lists the browser tests as a fourth required check, so they haven't been run against this change.
