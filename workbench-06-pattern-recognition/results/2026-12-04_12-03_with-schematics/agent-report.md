The Help page is live at `/help`, and the sidebar has a new last entry, `Help`, with the `CircleHelp` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (25 tests in 5 files).

**What changed**
- **`src/routes/help.tsx`** (new): shows the `Help` heading with "Questions about the admin? Write to support@example.com." below it. I created it, and the sidebar entry, with the project's ready-made `static-page` generator.
- **`src/app/shell/app-sidebar.tsx`**: adds `{ to: '/help', label: 'Help', icon: CircleHelp }` after Overview and Authors, plus the `CircleHelp` import.
- **`src/app/shell/help-page.test.tsx`** (new): two tests that run the real app.
  - Opening `/help` shows the heading and the paragraph.
  - The last sidebar link reads `Help` and points to `/help`, and clicking it opens the page.

I put the test outside `src/routes/` because the router would treat any file there as a page. I didn't run the Playwright end-to-end tests (`pnpm test:e2e`), which AGENTS.md also lists as required before a change is done.
