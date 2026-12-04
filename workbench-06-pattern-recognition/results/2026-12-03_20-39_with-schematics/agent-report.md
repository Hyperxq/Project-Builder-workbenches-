I added the About page at `/about` and its sidebar entry. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (43 tests). I didn't run `pnpm test:e2e`, the fourth check listed in AGENTS.md.

I used the project's `static-page` generator to create the page and the sidebar entry:
- **`src/routes/about.tsx`**: an `h1` reading "About", with "This admin manages the authors of the catalogue." below it. It's laid out the same way as the existing Help page.
- **`src/app/shell/app-sidebar.tsx`**: an `About` entry with the `Info` icon from `lucide-react`, linking to `/about`, after Overview, Authors and Help.
- **`src/routeTree.gen.ts`**: the route list was regenerated automatically to include `/about`.

The test is in `src/app/shell/about-page.test.tsx`, following the pattern of the Help page test. It checks that:
- visiting `/about` shows the heading and the paragraph;
- the sidebar lists Overview, Authors, Help, About in that order, and the About link points to `/about`;
- clicking that link opens the About page.
