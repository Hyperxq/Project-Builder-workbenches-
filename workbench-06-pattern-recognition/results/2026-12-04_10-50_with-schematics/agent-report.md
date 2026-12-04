The Changelog page is live at `/changelog`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (52 tests). I didn't run the e2e tests (`pnpm test:e2e`) or add an e2e spec, since you didn't ask for them.

- **Page:** I used the project's `static-page` generator. It created `src/routes/changelog.tsx` with the `Changelog` heading and "Version 1.4.0 adds author profiles." below it.
- **Sidebar:** the generator also added `Changelog` as the last sidebar entry, linking to `/changelog` with the `History` icon.
- **Test:** `src/app/changelog/changelog-page.test.tsx` checks that the heading and paragraph show at `/changelog`. It also checks that Changelog is the last sidebar entry and that clicking it opens the page.
- **About test change:** the existing About test assumed About was the last sidebar entry, which is no longer true. It now finds the About link by its name, so it doesn't depend on the order of the sidebar.

The version number "1.4.0" is typed directly into the page, unlike the sidebar footer, which reads the version from `package.json`. That's on purpose: the entry says what 1.4.0 added, so it shouldn't change when the version number goes up.
