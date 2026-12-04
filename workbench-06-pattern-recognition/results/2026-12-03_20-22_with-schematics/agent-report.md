I've added the Help page at `/help`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (25 tests in 4 files). I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists, and I didn't add an end-to-end test for the page.

- **Page:** `src/routes/help.tsx` shows the `Help` heading with "Questions about the admin? Write to support@example.com." below it.
- **Sidebar:** `src/app/shell/app-sidebar.tsx` now ends with a `Help` entry linking to `/help`, using the `CircleHelp` icon from `lucide-react`.
- **Tests:** `src/app/help-page.test.tsx` has two tests. The first opens `/help` and checks the heading and the paragraph. The second starts on the Overview page, checks that the last sidebar link is `Help` and points to `/help`, then clicks it and checks that the Help page opens.

I made the page and the sidebar entry with the project's existing `static-page` generator. I wrote the test by hand, and put it in `src/app/` because the page has no feature folder of its own.
