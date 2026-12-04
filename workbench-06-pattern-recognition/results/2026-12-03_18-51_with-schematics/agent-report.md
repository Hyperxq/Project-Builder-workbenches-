I added the Changelog page at `/changelog` and its sidebar entry. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 56 tests in 11 files.

- **Page:** `src/routes/changelog.tsx` shows an `h1` reading "Changelog" with "Version 1.4.0 adds author profiles." below it. It uses the same layout as the About and Help pages.
- **Sidebar:** `src/app/shell/app-sidebar.tsx` now has a `Changelog` entry linking to `/changelog`, with the `History` icon from `lucide-react`, after About.
- **Test:** `src/app/changelog-page.test.tsx` checks that the heading and paragraph appear at `/changelog`. It also checks that clicking the sidebar link goes to the page. It is modelled on the About page test.

The page and sidebar entry came from the project's `static-page` schematic, which does exactly this job. I wrote the test by hand.

"1.4.0" is written into the page text as you gave it. The sidebar footer reads its version from `package.json`, but this page won't change when the version is bumped — which seems right for a changelog entry about a past release.

I didn't run the Playwright suite (`pnpm test:e2e`), which `AGENTS.md` also lists as a check before a change is done.
