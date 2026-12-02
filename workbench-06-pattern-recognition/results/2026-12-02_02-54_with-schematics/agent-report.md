I added the Changelog page at `/changelog` and a test for it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (53 tests). I didn't run `pnpm test:e2e`, the fourth check listed in AGENTS.md.

- **Page:** `src/routes/changelog.tsx` shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it. I made it, and the sidebar entry, with the project's existing `static-page` generator. The generated page matches the existing About and Help pages.
- **Sidebar:** `Changelog` is now the last entry, after About, with the `History` icon and a link to `/changelog`.
- **Test:** `src/app/changelog-page.test.tsx`, modeled on the About page test. It checks that the heading and paragraph appear at `/changelog`, and that clicking the sidebar entry opens the page.

The "1.4.0" in the paragraph is typed into the page as you gave it. The version in the sidebar footer is read from `package.json`, but this paragraph won't change when the version does.
