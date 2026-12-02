The Help page is live at `/help`, and the sidebar has a `Help` entry with the `CircleHelp` icon, placed after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (30 tests). I didn't run the end-to-end suite (`pnpm test:e2e`) or add a Playwright spec for the page, since you didn't ask for them.

**What changed:**
- **`src/features/help/presentation/help-page.tsx`**: the page itself, with the `h1` "Help" and the support paragraph. It uses the same header layout as the Overview page.
- **`src/routes/help.tsx`**: a short route file that connects `/help` to that page.
- **`src/app/shell/app-sidebar.tsx`**: one new line in the sidebar's list of entries, plus the icon import.
- **`src/features/help/presentation/help-page.test.tsx`**: two tests:
  - Opening `/help` shows the heading and the exact paragraph.
  - Starting from `/`, the sidebar lists the entries in the order Overview, Authors, Help. The Help link points to `/help`, and clicking it opens the page.

The router's route file (`src/routeTree.gen.ts`) is rebuilt automatically during the build and isn't tracked by git, so the new route needed no change there.
