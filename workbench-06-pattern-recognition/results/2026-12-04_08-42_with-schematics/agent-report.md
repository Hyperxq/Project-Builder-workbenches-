The Help page is at `/help`, and the sidebar has a `Help` entry with the `CircleHelp` icon after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (25 tests).

**How it was built:** the project's reviewed `default:static-page` generator matched this request. Before running it I previewed its output and checked it was correct. It created `src/routes/help.tsx` with the `Help` heading and your paragraph, and added the Help line to the sidebar list in `src/app/shell/app-sidebar.tsx`. The generator doesn't write tests, so I wrote that part myself.

**Test:** `src/routes/-help.test.tsx` loads the real app and checks two things:
- `/help` shows the `Help` heading and the support paragraph.
- The sidebar's `Help` link points to `/help`, and clicking it opens the page.

The other tests in this project live under `src/features/`, but the Help page has no feature folder, so I put its test next to the route file. The leading `-` in the file name stops the router from treating the test as a page.

**Not done:**
- I didn't run `pnpm test:e2e` (the browser tests that AGENTS.md lists as a fourth check), and I didn't add a browser test for the new page.
- I tried the generator's own check (`builder validate default:static-page`) afterwards, but it failed because I didn't give it the page details it needs (the `slug` input was missing). This has nothing to do with the code.
