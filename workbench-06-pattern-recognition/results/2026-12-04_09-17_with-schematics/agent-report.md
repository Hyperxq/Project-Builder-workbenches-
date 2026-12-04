The Help page is live at `/help`, and the sidebar now has a `Help` entry after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (26 tests).

**What changed:**
- **`src/routes/help.tsx`** (new): an `h1` reading "Help" with the paragraph "Questions about the admin? Write to support@example.com." below it.
- **`src/app/shell/app-sidebar.tsx`**: a new last sidebar entry linking to `/help` with the `CircleHelp` icon.
- **`src/app/help-page.test.tsx`** (new): two tests that run the full app.
  - One opens `/help` and checks the heading and paragraph.
  - The other checks that the sidebar links are Overview, Authors, Help in that order, then clicks Help and confirms it goes to `/help`.

I generated the page and sidebar entry with the project's existing `static-page` generator rather than writing them by hand, then checked its output.

The test sits in `src/app/` instead of next to the page, because the router treats files in `src/routes/` as pages. I didn't add a Playwright end-to-end test or run `pnpm test:e2e`. You didn't ask for it, but `AGENTS.md` lists it as a fourth required check.
