I added the About page at `/about` and a test for it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (40 tests, including the 2 new ones). I didn't run the e2e gate (`pnpm test:e2e`) because you didn't ask for it.

- **Page** (`src/routes/about.tsx`): an `h1` reading "About" with "This admin manages the authors of the catalogue." below it. It uses the same layout and styles as the Help page. I created it and the sidebar entry with the project's `static-page` schematic.
- **Sidebar** (`src/app/shell/app-sidebar.tsx`): a new "About" entry linking to `/about` with the `Info` icon from `lucide-react`, placed after Overview, Authors and Help.
- **Test** (`src/app/about/about-page.test.tsx`): follows the Help page's test. It checks that the heading and paragraph show at `/about`, and that clicking the sidebar entry opens the page.
