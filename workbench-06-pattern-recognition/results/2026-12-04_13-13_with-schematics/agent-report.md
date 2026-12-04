I added the Help page at `/help` and its sidebar entry, plus a test. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (4 test files, 25 tests).

**How:** the project's `default:static-page` schematic does exactly this job, so I ran it with title `Help`, slug `help`, icon `CircleHelp` and your paragraph. It made two changes, which I checked against your spec:
- **`src/routes/help.tsx`** (new): the page, with an `h1` reading "Help" and "Questions about the admin? Write to support@example.com." below it.
- **`src/app/shell/app-sidebar.tsx`**: a `Help` entry linking to `/help` with the `CircleHelp` icon, after Overview and Authors.

**Test** (`src/app/help-page.test.tsx`), which runs against the real app:
1. Opening `/help` shows the `Help` heading and the support paragraph.
2. The last sidebar link reads "Help", points to `/help`, and clicking it opens the Help page.

I put the test outside `src/routes/` because the router turns files in that folder into routes.

AGENTS.md also lists `pnpm test:e2e` (Playwright) as a fourth required check. I didn't add an end-to-end test for this page or run that check, since you asked for the other three.
