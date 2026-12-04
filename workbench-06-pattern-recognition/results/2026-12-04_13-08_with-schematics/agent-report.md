I added the Changelog page at `/changelog` and a test for it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (54 tests), and `builder validate` reports no problems. I didn't run the end-to-end tests (`pnpm test:e2e`).

- **Page:** I generated it with the project's `static-page` schematic. It created `src/routes/changelog.tsx`, which shows the `h1` "Changelog" and the paragraph "Version 1.4.0 adds author profiles."
- **Sidebar:** the same schematic added a `Changelog` entry with the `History` icon to `src/app/shell/app-sidebar.tsx`, after About.
- **Test:** `src/app/shell/changelog-page.test.tsx` checks that the heading and paragraph render. It also checks that Changelog is the last sidebar link, points to `/changelog`, and opens the page when clicked.
- **Existing tests:** the Help and About tests check the exact list of sidebar links, so I added `Changelog` to that list in both. I also renamed the About test from "as the last entry" to "after Help", since About is no longer last.

The "1.4.0" in the paragraph is fixed text. Unlike the version shown in the sidebar footer, it is not read from `package.json`.
