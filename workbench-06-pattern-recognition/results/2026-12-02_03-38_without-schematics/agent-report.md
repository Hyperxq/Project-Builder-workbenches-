The Changelog page is live at `/changelog`, and the sidebar now has a Changelog entry with the `History` icon after About. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (52 tests). I didn't run the e2e suite (`pnpm test:e2e`), and I didn't add an e2e spec for the page.

**What I added:**
- **Page:** `src/features/changelog/presentation/changelog-page.tsx`, with the `Changelog` heading and the paragraph "Version 1.4.0 adds author profiles." It's wired up by a short route file, `src/routes/changelog.tsx`, built the same way as the About page.
- **Sidebar:** one new line in `src/app/shell/app-sidebar.tsx`.
- **Test:** `changelog-page.test.tsx` checks that the heading and paragraph render. It also checks that the sidebar lists Changelog last, links to `/changelog`, and opens the page when clicked.

**Other changes:**
- **About page test:** this test checks the full, exact list of sidebar links, so it would have failed once Changelog was added. I added `Changelog` to its expected list.
- **Version number:** "1.4.0" is written into the paragraph exactly as you gave it. Unlike the sidebar footer, it won't update when `package.json` changes.
