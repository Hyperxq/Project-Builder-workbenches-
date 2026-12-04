The Changelog page is live at `/changelog`, with its heading and paragraph, and the sidebar now has a `Changelog` entry at the end with the `History` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (53 tests). I didn't run the e2e tests (`pnpm test:e2e`) and didn't add an e2e spec.

**How it was built:** I used the project's existing `static-page` generator. It created `src/routes/changelog.tsx` (heading plus the paragraph "Version 1.4.0 adds author profiles.") and added `{ to: '/changelog', label: 'Changelog', icon: History }` as the last sidebar entry.

**Tests:**
- **New, `src/app/changelog/changelog-page.test.tsx`:** checks that the heading and paragraph render, that Changelog is the last sidebar link, that it points to `/changelog` and shows the `History` icon, and that clicking it opens the page.
- **Changed, `src/app/about/about-page.test.tsx`:** this test required About to be the *last* sidebar entry, which is no longer true. It now only checks that About is in the sidebar. The Help test got the same change when About was added.

**Icon check:** in this version of `lucide-react`, `History` is just another name for the `RotateCcwClock` icon, so there's no `lucide-history` class on the page to look for. The test instead compares the sidebar icon to a freshly rendered `History` icon.

The version number in the paragraph is typed in as the text you gave. Unlike the sidebar footer, it won't update when `package.json` changes.
