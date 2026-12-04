The Changelog page is live at `/changelog`. It shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it, and the sidebar has a new last entry, `Changelog`, using the `History` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (60 tests). I didn't run the e2e suite (`pnpm test:e2e`), which `AGENTS.md` also lists as a gate.

**What changed:**
- **The page and sidebar entry:** I generated these with the project's `static-page` schematic, after checking its preview. It created `src/routes/changelog.tsx` and added one line to the sidebar list in `src/app/shell/app-sidebar.tsx`.
- **New test** (`src/routes/-changelog.test.tsx`): checks that the heading and paragraph render, that the sidebar link points to `/changelog` and is the last entry, and that clicking it opens the page.
- **Existing test edit:** the About page test required About to be the last sidebar link, which is no longer true. I changed it to check only that the link is in the sidebar, the same fix made to the Help test when About was added.

**Version number:** the paragraph has "1.4.0" typed in. The sidebar footer reads its version from `package.json` instead, so the two will differ after the next version bump. I kept it fixed because "adds author profiles" describes that one release.
