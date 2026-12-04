The Help page is now at `/help`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass: 25 tests, including the 2 new ones. I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists, and I didn't add an e2e spec or accessibility scan for the page.

**How it was built:** I used the repo's `static-page` generator (`builder execute default:static-page`), which matched the request exactly. It made two changes:
- **`src/routes/help.tsx`** (new): the page, with the `Help` heading and the paragraph "Questions about the admin? Write to support@example.com."
- **`src/app/shell/app-sidebar.tsx`**: a `Help` entry linking to `/help` with the `CircleHelp` icon, after Overview and Authors.

**Test:** `src/app/help/help-page.test.tsx` renders the real app. One test loads `/help` and checks the heading and paragraph. The other clicks the sidebar's Help link and checks that it goes to `/help` and shows the page. I kept it out of `src/routes/` so the router doesn't treat the test file as a page.
