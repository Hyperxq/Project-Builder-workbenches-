I've added the Help page at `/help`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (24 tests). I didn't run the e2e tests (`pnpm test:e2e`).

- **Page:** `src/routes/help.tsx` shows the `Help` heading with "Questions about the admin? Write to support@example.com." below it, styled like the other pages. I made it with the project's existing `static-page` generator rather than writing it by hand.
- **Sidebar:** `src/app/shell/app-sidebar.tsx` now ends with a `Help` entry that links to `/help` and uses the `CircleHelp` icon.
- **Test:** `src/app/help-page.test.tsx` runs the real app and checks two things:
  - Opening `/help` shows the heading and the paragraph.
  - The last sidebar link is `Help`, and clicking it opens the page.

There's no feature folder for a static page, so the test file sits in `src/app/`. Move it if you'd rather keep it somewhere else.
