The Changelog page is live at `/changelog`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (55 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

**What changed:**
- **`src/routes/changelog.tsx`** (new): the page, with an `h1` reading "Changelog" and the paragraph "Version 1.4.0 adds author profiles." I made it with the repo's `static-page` generator, the same pattern as the Help and About pages.
- **`src/app/shell/app-sidebar.tsx`**: a `Changelog` entry linking to `/changelog`, with the `History` icon, placed after About.
- **`src/app/changelog-page.test.tsx`** (new): checks that the heading and paragraph render, that the sidebar entries are in the right order with Changelog last, and that clicking the entry goes to `/changelog`.
- **`help-page.test.tsx` and `about-page.test.tsx`**: both check the full list of sidebar entries, so I added `Changelog` to the end of that list in each.

The version number "1.4.0" is written into the page text exactly as you asked. The sidebar footer reads its version from `package.json` instead, but a changelog line describes a past release, so it shouldn't change when the version is bumped.
