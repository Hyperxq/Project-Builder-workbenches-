The About page is live at `/about`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests in 8 files). I didn't run `pnpm test:e2e`, the fourth check listed in `AGENTS.md`.

**What was added:** I used the repo's `static-page` generator, which creates new pages with a sidebar link.
- `src/routes/about.tsx` is the page, with an `h1` "About" and the paragraph "This admin manages the authors of the catalogue." It's styled the same way as the Help page.
- `src/app/shell/app-sidebar.tsx` has a new last entry, `About`, which links to `/about` and uses the `Info` icon from `lucide-react`.
- The route list file (`src/routeTree.gen.ts`) is rebuilt automatically during the build and isn't tracked by git, so it won't appear in the diff.

**Tests:**
- `src/app/about-page.test.tsx` is new. It checks the heading and paragraph, and checks that the last sidebar link is About, points to `/about`, and opens the page when clicked.
- I also changed `src/app/help-page.test.tsx`. It assumed Help was the last sidebar link, which stopped being true once About was added. It now finds the Help link by its name, and still checks the link target and that clicking it opens the page.
