The About page is live at `/about`. It shows an `About` heading with "This admin manages the authors of the catalogue." below it, and the sidebar now ends with an About link using the `Info` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (40 tests).

- **Page and sidebar:** I generated both with the project's `static-page` schematic, which builds pages the same way as the existing Help page. It created `src/routes/about.tsx` and added one line at the end of the sidebar list in `src/app/shell/app-sidebar.tsx`. Running `builder validate` afterwards found no problems.
- **Test:** `src/routes/-about.test.tsx` follows the Help page's test. It checks that the heading and paragraph appear at `/about`, and that clicking the sidebar link opens the page.

I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists, and I didn't add a browser (end-to-end) test for the page, since you asked only for the other three.
