The Changelog page is now at `/changelog`. It has an `h1` reading "Changelog" with the paragraph "Version 1.4.0 adds author profiles." below it. The sidebar has a new last entry, "Changelog", with the `History` icon, linking to the page. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a required check.

- **Page and sidebar entry:** I generated these with the project's existing static-page generator, so the page is built the same way as the Help and About pages.
- **Test:** the generator doesn't produce a test, so I wrote `src/app/changelog-page.test.tsx` by hand, copying the About page's test. It checks that the heading and paragraph appear, and that clicking the sidebar entry opens `/changelog`.

The paragraph has "1.4.0" typed in directly. The sidebar footer reads its version from `package.json` on purpose so it updates by itself, but this paragraph is a fixed changelog note, so a hardcoded number seemed right there.

Files changed: `src/routes/changelog.tsx` (new), `src/app/shell/app-sidebar.tsx`, `src/app/changelog-page.test.tsx` (new).
