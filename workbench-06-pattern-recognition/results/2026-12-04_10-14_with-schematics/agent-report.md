The Changelog page is live at `/changelog`, with an `h1` reading "Changelog" and the paragraph "Version 1.4.0 adds author profiles." below it. The sidebar has a new `Changelog` entry with the `History` icon, placed after About. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass. I didn't run the e2e suite (`pnpm test:e2e`), which you didn't ask for.

- **How:** I generated the page and sidebar entry with the project's `default:static-page` schematic, so they match the existing Help and About pages. The page is in `src/routes/changelog.tsx`, and the sidebar line is in `src/app/shell/app-sidebar.tsx`.
- **Test:** `src/app/changelog-page.test.tsx` checks the heading and paragraph. It also checks that Changelog is the last sidebar entry and that clicking it opens `/changelog`.
- **Existing test changed:** `src/app/about-page.test.tsx` assumed About was the last sidebar entry, so it would have failed. It now finds the About link by its address and checks that the first four entries are still in order. This is the same fix the About change made to the Help test.

The "1.4.0" in the paragraph is fixed text, as you specified. Unlike the version shown in the sidebar footer, it won't update when `package.json` changes.
