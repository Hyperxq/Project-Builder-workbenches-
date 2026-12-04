The Changelog page is live at `/changelog`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (55 tests). I didn't run the e2e tests (`pnpm test:e2e`), since you didn't ask for them.

- **Page:** `src/routes/changelog.tsx` shows an `h1` reading "Changelog" with the paragraph "Version 1.4.0 adds author profiles." under it. I generated it with the repo's `static-page` schematic, so it is built the same way as the Help and About pages.
- **Sidebar:** the `Changelog` entry links to `/changelog` with the `History` icon, after About.
- **Test:** `src/app/changelog-page.test.tsx` checks that the heading and paragraph render. It also checks that Changelog is the last sidebar link, points to `/changelog` and shows an icon, and that clicking it opens the page.

**Things to know:**
- **Icon check:** in the installed lucide-react (v1.31.0), `History` is just another name for the `RotateCcwClock` icon, so its CSS class isn't `lucide-history`. The test only confirms that an icon is there, not which one.
- **About test changed:** it required About to be the last sidebar link, which the new entry broke. It now only requires About to come after Help, matching how the Help test is written.
- **Version is hardcoded:** "1.4.0" is fixed text in the paragraph and won't follow `package.json`. The sidebar footer does read its version from there, so the two can drift apart after a version bump.
