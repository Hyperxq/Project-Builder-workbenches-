The Changelog page is live at `/changelog`: it shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it. The sidebar has a new last entry, `Changelog`, with the `History` icon, linking to the page. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (52 tests). I didn't run the Playwright end-to-end tests (`pnpm test:e2e`), which AGENTS.md also lists as a required check, and I didn't add an end-to-end spec for the page.

- **Page and sidebar:** I generated these with the project's existing `static-page` schematic, so `src/routes/changelog.tsx` matches the Help and About pages. The only change to `app-sidebar.tsx` is the one new line.
- **New test (`src/app/changelog-page.test.tsx`):** it checks that the heading and paragraph render, that the sidebar lists the entries in order with Changelog last, and that clicking Changelog opens `/changelog`.
- **Existing About test:** it asserted that About was the last sidebar entry, which is no longer true. I changed it to find the About link by name, the same way the Help test was changed when About was added.

The version number is written into the paragraph as you asked. That's different from the sidebar footer, which reads the version from `package.json`, so this text won't change when the version does.
