The Help page is live at `/help`, and the sidebar has a `Help` entry with the `CircleHelp` icon after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, including the 2 new tests. I didn't run the end-to-end tests (`pnpm test:e2e`), and I didn't add an e2e test for the page.

I built the page with the project's `static-page` generator rather than writing it by hand. It created `src/routes/help.tsx`, with the `h1` reading "Help" and the paragraph "Questions about the admin? Write to support@example.com.", and added the sidebar entry in `src/app/shell/app-sidebar.tsx`. I checked both against your spec.

**Tests** (`src/app/help-page.test.tsx`), both run against the real app:
- Opening `/help` shows the heading and the paragraph.
- Help is the last link in the sidebar, it points to `/help`, and clicking it opens the page.

The test file is in `src/app/` because Help has no feature folder, and any file in `src/routes/` would be treated as a page.
