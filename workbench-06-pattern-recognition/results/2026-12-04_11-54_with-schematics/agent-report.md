I added the About page at `/about` and a test for it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (40 tests across 8 files), and `builder validate` reported no findings. I didn't run the e2e gate (`pnpm test:e2e`).

- **Page:** I generated it with the repo's `static-page` schematic, which creates pages the same way the Help page was built. `src/routes/about.tsx` shows an `h1` reading "About" with "This admin manages the authors of the catalogue." below it.
- **Sidebar:** `src/app/shell/app-sidebar.tsx` now has an `About` entry with the `Info` icon from `lucide-react`. It's last in the list, after Help.
- **Test:** `src/app/shell/about-page.test.tsx` follows the Help page test. It checks that the heading and paragraph render at `/about`, and that clicking the sidebar About link (`href="/about"`) opens the page.
