I added the Changelog page at `/changelog`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (56 tests). I didn't run the e2e tests (`pnpm test:e2e`), since you didn't list them.

- **Page and sidebar entry:** I generated these with the project's `static-page` template, which matches what you asked for. It created `src/routes/changelog.tsx`, with the `Changelog` heading and the paragraph "Version 1.4.0 adds author profiles." It also added the last sidebar entry, `Changelog`, which links to `/changelog` and uses the `History` icon from `lucide-react`.
- **Test:** the new `src/app/changelog-page.test.tsx` follows the existing About page test. It checks that the page shows the heading and paragraph, that `Changelog` is the last sidebar link, and that clicking it opens `/changelog`.
- **Existing tests:** the Help and About tests check the full list of sidebar links, so I added `'Changelog'` to the end of that list in both.

The "1.4.0" in the paragraph is written into the page as fixed text. That's unlike the sidebar footer, which reads the current version from `package.json`. That seems right for a changelog entry, which describes one specific release, but it means the text won't change when the version does.
