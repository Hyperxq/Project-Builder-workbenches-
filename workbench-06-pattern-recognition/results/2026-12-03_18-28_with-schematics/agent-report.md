The Changelog page is now at `/changelog`. It shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it. The sidebar has a new last entry, `Changelog`, with the `History` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (50 tests), and `builder validate` found no problems. I didn't run the e2e tests (`pnpm test:e2e`), and no e2e spec was added for this page.

- **Page and sidebar:** I used the project's `static-page` schematic rather than writing them by hand. It created `src/routes/changelog.tsx` and added the `Changelog` line to the sidebar list in `src/app/shell/app-sidebar.tsx`.
- **New test:** `src/app/changelog-page.test.tsx`, following the About page test. It checks that the heading and paragraph appear, that Changelog comes last in the sidebar, and that clicking it goes to `/changelog`.
- **Existing tests:** I also edited `about-page.test.tsx` and `help-page.test.tsx`. Both check the full list of sidebar entries, so they needed `Changelog` added to stay green.

The version number in the paragraph is typed into the page as text, so it won't change when `package.json` does. That's unlike the sidebar footer, which reads the version from `package.json`.
