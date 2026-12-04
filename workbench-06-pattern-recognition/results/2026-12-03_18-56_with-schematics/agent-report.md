I added the Help page at `/help` and its sidebar entry, plus a test. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 25 of 25 tests passing. I didn't run the e2e tests.

**How it was built:** most of it came from the project's existing `static-page` generator, run with slug `help`, title `Help`, icon `CircleHelp` and your paragraph as the body. I previewed its output before running it, and it matched the spec:
- **`src/routes/help.tsx`** (new): the page, with the `Help` heading and "Questions about the admin? Write to support@example.com." below it.
- **`src/app/shell/app-sidebar.tsx`**: a `Help` entry linking to `/help` with the `CircleHelp` icon, after Overview and Authors.

**The test** (`src/routes/-help.test.tsx`, written by hand) runs against the real app. It checks that the heading and paragraph render at `/help`, and that clicking the sidebar link opens the page. Other tests in this project live under `src/features/`, but this page has no feature folder, so I put the test next to the route. The `-` at the start of the filename stops the router from treating it as a page.

**Generator issue:** the generator's search listing said it covered "add a page test", but it doesn't create a test. Whoever maintains the `static-page` generator should either add one or fix what it claims to cover.
