The Changelog page is live at `/changelog`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (51 tests). I didn't run the Playwright end-to-end tests, and there's no end-to-end test for this page.

- **Page:** I generated it with the project's `static-page` schematic. It created `src/routes/changelog.tsx`, which shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it.
- **Sidebar:** the same schematic added a `Changelog` entry with the `History` icon after About, as the last item.
- **Test:** `src/app/changelog/changelog-page.test.tsx` checks that the heading and paragraph render. It also checks that Changelog is the last sidebar link and that clicking it opens the page.
- **About test change:** the About test required About to be the last sidebar entry, which is no longer true. It now only checks that About comes after Help. The Help test was loosened the same way when About was added.

The "1.4.0" in the paragraph is typed into the page, as you gave it. The sidebar footer's version is read from `package.json`, but this paragraph won't change when the version does.
