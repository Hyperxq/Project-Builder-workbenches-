I added the Changelog page at `/changelog` with a test. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (52 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate, and I didn't add an e2e spec.

- **Page and sidebar:** I used the project's existing `static-page` generator, the same one behind the About and Help pages. It created `src/routes/changelog.tsx` with the `Changelog` heading and the paragraph "Version 1.4.0 adds author profiles." It also added a `Changelog` entry with the `History` icon at the end of the sidebar in `src/app/shell/app-sidebar.tsx`, after About.
- **Test:** `src/app/changelog/changelog-page.test.tsx` follows the About page's test. It checks that the heading and paragraph show at `/changelog`, that the sidebar link points to `/changelog`, and that clicking it opens the page.

The version "1.4.0" is written into the paragraph text. The sidebar footer reads the version from `package.json`, but this page won't change when the version does.
