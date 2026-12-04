I added the About page at `/about`. It has an `h1` reading "About" with the paragraph "This admin manages the authors of the catalogue." below it, and the sidebar now ends with an About entry that uses the `Info` icon and links to `/about`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (48 tests). The "scrollTo() not implemented" lines in the test output are only warnings from the test environment.

- **Page and sidebar:** I generated these with the project's `static-page` schematic, after previewing its output to confirm it matched the request. It created `src/routes/about.tsx` and added the entry to `src/app/shell/app-sidebar.tsx`.
- **Test:** `src/routes/-about.test.tsx` follows the existing Help page test. It checks that the heading and paragraph render at `/about`, and that clicking the sidebar link goes to the page.

I didn't run the end-to-end tests (`pnpm test:e2e`). The project's checklist includes them, but you didn't ask for them.
