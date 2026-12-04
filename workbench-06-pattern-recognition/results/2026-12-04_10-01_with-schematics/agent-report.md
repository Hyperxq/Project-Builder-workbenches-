The Changelog page is live at `/changelog`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (57 tests). I didn't run the Playwright e2e tests (`pnpm test:e2e`), and I didn't add an e2e spec for the page.

- **Page:** `src/routes/changelog.tsx` shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it. It's styled the same way as the About and Help pages.
- **Sidebar:** `Changelog` is now the last entry, linking to `/changelog` with the `History` icon from `lucide-react`.

I generated both of those with the project's existing `static-page` schematic rather than writing them by hand.

**Tests:** the new `src/app/shell/changelog-page.test.tsx` checks that the heading and paragraph render at `/changelog`. It also checks that the last sidebar link is `Changelog` and that clicking it opens the page.

I also changed `about-page.test.tsx`. It expected About to be the last sidebar entry, which is no longer true, so it now finds the link by its label. The Help test got the same fix when About was added.

The version in the paragraph is typed directly into the page, unlike the sidebar footer, which reads it from `package.json`. That's deliberate: this text describes what 1.4.0 added, so it shouldn't change when the version is bumped.
