The Changelog page is at `/changelog`, with the heading and paragraph you asked for. The sidebar's new `Changelog` entry (with the `History` icon) comes after About. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (58 tests). I didn't run the e2e tests (`pnpm test:e2e`).

**How I made it:** I used the project's `static-page` schematic, which generated:
- `src/routes/changelog.tsx`: the page, laid out the same way as the Help and About pages.
- `src/app/shell/app-sidebar.tsx`: the `History` import and one new line in the sidebar's menu list.

**Test:** I added `src/app/changelog-page.test.tsx`, written like the About page test. It checks that `/changelog` shows the heading and paragraph, and that clicking the sidebar link goes to `/changelog`.

**Decision for you:** the paragraph's version number is typed into the page as "1.4.0". The sidebar footer reads its version from `package.json`, so the two will stop matching after the next version bump. I used the exact sentence you gave because it describes what that release added. If you'd rather the page always show the current version, it can read it from `package.json` the way the footer does.
