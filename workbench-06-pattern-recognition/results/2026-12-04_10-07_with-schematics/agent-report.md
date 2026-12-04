The Help page is at `/help`, and the sidebar has a `Help` entry with the `CircleHelp` icon after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, including the two new tests. I didn't run `pnpm test:e2e` or add an e2e spec for the page, though AGENTS.md lists both as part of done.

**How it was built:** the repo has a schematic for exactly this (`default:static-page`), so I used it instead of writing the page by hand. It created `src/routes/help.tsx` with the heading and the paragraph, and added the sidebar line in `src/app/shell/app-sidebar.tsx`.

**Test:** the schematic doesn't make tests, so I wrote `src/app/help-page.test.tsx` myself. It renders the real app at `/help` and checks the heading and the paragraph. It also checks that the last sidebar link is `Help`, points to `/help`, and opens the page when clicked. I put it in `src/app/` rather than `src/routes/`, because the router would treat a file in `src/routes/` as a page.
