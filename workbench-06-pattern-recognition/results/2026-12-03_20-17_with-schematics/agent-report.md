The Changelog page is live at `/changelog`. It shows an `h1` reading "Changelog" with "Version 1.4.0 adds author profiles." below it. The sidebar now has a Changelog entry with the `History` icon, after Overview, Authors, Help and About. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (57 tests).

**What changed:**
- **`src/routes/changelog.tsx`** (new): the page itself, laid out the same way as the existing Help and About pages.
- **`src/app/shell/app-sidebar.tsx`**: the new sidebar entry and the `History` icon import.
- **`src/routes/-changelog.test.tsx`** (new): checks that the heading and paragraph show up at `/changelog`. It also checks that the sidebar entries are in the right order and that clicking Changelog goes to the page.
- **`src/routes/-help.test.tsx`** and **`src/routes/-about.test.tsx`**: these check the full list of sidebar entries, so I added Changelog to the expected list in both.

I generated the page and sidebar entry with the project's `static-page` schematic and wrote the test by hand, based on the About page's test.

The version number is typed directly into the page text, so it won't change when `package.json` does. The sidebar footer works differently: it reads the version from `package.json`. Since this is a changelog entry, a fixed number seemed right.

I didn't run the end-to-end tests (`pnpm test:e2e`), and I didn't add an end-to-end test for the new page.
