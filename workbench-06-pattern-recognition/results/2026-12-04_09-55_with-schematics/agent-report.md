I added the Help page at `/help` and its sidebar entry, plus a test. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (26 tests, including the 2 new ones). I didn't run the e2e suite (`pnpm test:e2e`) or add an e2e spec for the page.

**What changed:**
- **`src/routes/help.tsx`** (new): an `h1` reading "Help" with the paragraph "Questions about the admin? Write to support@example.com." below it, styled like the Overview page header.
- **`src/app/shell/app-sidebar.tsx`**: a `Help` entry linking to `/help` with the `CircleHelp` icon from `lucide-react`, after Overview and Authors.

I generated both with the project's existing `static-page` schematic, which does exactly this, and then read through the output.

**The test**, `src/app/shell/help-page.test.tsx`, uses the real app:
1. It opens `/help` and checks that the heading and paragraph appear.
2. It starts at `/`, checks that the last sidebar link is "Help" pointing to `/help`, clicks it, and checks that the Help page loads.

The test sits in `src/app/shell/` rather than next to the route because the router treats every file in `src/routes/` as a route.
