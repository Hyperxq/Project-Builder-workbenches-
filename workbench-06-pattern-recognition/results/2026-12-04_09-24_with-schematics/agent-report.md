The Changelog page is at `/changelog`. It shows an `h1` reading "Changelog" with "Version 1.4.0 adds author profiles." below it. The sidebar now has a Changelog entry with the `History` icon, after About. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (63 tests). I didn't run `pnpm test:e2e` because you didn't ask for it.

- **Page and sidebar:** I generated these with the project's `static-page` schematic. It created `src/routes/changelog.tsx` and added one line to the sidebar list in `src/app/shell/app-sidebar.tsx`. The page follows the same layout as the Help and About pages.
- **New test:** `src/app/changelog-page.test.tsx` checks that the heading and paragraph render, that Changelog is the last sidebar link, and that clicking it goes to `/changelog`.
- **Existing tests changed:** the Help and About page tests check the full list of sidebar links in order, so I added `Changelog` to the end of that list in both.

The version number in the paragraph is typed into the page as plain text, as you specified. Unlike the sidebar footer, which reads the version from `package.json`, it won't update when the version changes.
