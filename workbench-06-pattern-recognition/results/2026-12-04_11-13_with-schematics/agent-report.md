The Changelog page is now at `/changelog`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (46 tests). I didn't run the end-to-end tests (`pnpm test:e2e`), which the project's own done-checklist also includes.

**What changed:**
- **`src/routes/changelog.tsx`** (new): shows an `h1` "Changelog" and the paragraph "Version 1.4.0 adds author profiles." It's built the same way as the Help and About pages.
- **`src/app/shell/app-sidebar.tsx`**: a `Changelog` entry with the `History` icon from `lucide-react`, added after About.

I generated both with the project's `static-page` code generator rather than writing them by hand.

**Tests:**
- **`src/app/changelog-page.test.tsx`** (new): checks that the heading and paragraph render. It also checks that the last sidebar link is Changelog, points to `/changelog`, and opens the page when clicked.
- **`src/app/about-page.test.tsx`**: this test expected About to be the last sidebar link, which is no longer true. It now finds the About link by name, the same fix the Help test got when About was added.

The version number in the paragraph is typed into the page as written. A recent change made the sidebar footer read the version from `package.json` so it updates on its own, but this paragraph won't. It will still say 1.4.0 after the version changes.
