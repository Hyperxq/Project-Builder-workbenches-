The Changelog page is now at `/changelog`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (48 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md lists as a fourth check.

- **Page:** I generated it with the project's `static-page` schematic. The new `src/routes/changelog.tsx` shows an `h1` reading "Changelog" and the paragraph "Version 1.4.0 adds author profiles." below it. It uses the same layout as the Help and About pages.
- **Sidebar:** a `Changelog` entry with the `History` icon from `lucide-react` now comes last, after Overview, Authors, Help and About.
- **Test:** the new `src/app/changelog-page.test.tsx` checks that `/changelog` shows the heading and paragraph. It also checks that the sidebar entry is last and that clicking it opens `/changelog`.
- **Existing test updated:** `about-page.test.tsx` checked the exact list of sidebar entries, so I added `'Changelog'` to the end of that list.

I wrote the version number "1.4.0" directly in the paragraph. The footer reads its version from `package.json`, but a changelog entry describes a past release, so this text should stay the same when the version goes up.
