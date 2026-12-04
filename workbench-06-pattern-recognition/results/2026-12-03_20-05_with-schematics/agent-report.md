I added the Changelog page at `/changelog` with a test, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (63 tests in 11 files). I didn't run the e2e tests (`pnpm test:e2e`).

- **Page and sidebar:** I generated both with the project's existing `static-page` schematic (a code generator). It created `src/routes/changelog.tsx`, with the `Changelog` heading and the paragraph "Version 1.4.0 adds author profiles." It also added the `Changelog` entry with the `History` icon to the end of the sidebar in `src/app/shell/app-sidebar.tsx`, after About.
- **Test:** the schematic doesn't generate one, so I wrote `src/routes/-changelog.test.tsx` by hand, following the existing About page test. It checks that the heading and paragraph show up at `/changelog`, and that clicking the sidebar link goes there.

The "1.4.0" in the paragraph is typed into the page. The sidebar footer reads its version from `package.json` instead. I left it fixed because a changelog line describes one past release, so it shouldn't change when the version is bumped.
