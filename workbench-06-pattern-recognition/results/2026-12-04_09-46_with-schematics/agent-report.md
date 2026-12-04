I added the About page at `/about`. It has an `About` heading and the paragraph "This admin manages the authors of the catalogue." The sidebar now ends with an `About` entry that links to `/about` and uses the `Info` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (46 tests). I didn't run the end-to-end tests (`pnpm test:e2e`), which `AGENTS.md` also lists among the project's checks.

- **Page and sidebar:** I used the project's existing `static-page` generator, which builds exactly this kind of page. It created `src/routes/about.tsx` and added the entry to `src/app/shell/app-sidebar.tsx`, after Help.
- **Test:** `src/app/about-page.test.tsx` follows the existing Help page test. It checks that the heading and paragraph appear at `/about`, and that clicking the sidebar link opens the page.
- **Route list:** the file listing all routes (`src/routeTree.gen.ts`) is rebuilt automatically during `pnpm typecheck` and isn't tracked by git, so it won't show in the changes.
