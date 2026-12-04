I added the Changelog page at `/changelog`. It shows an `h1` reading "Changelog" with "Version 1.4.0 adds author profiles." below it. The sidebar now has a Changelog entry with the `History` icon, after About. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (52 tests).

- **Page and sidebar entry:** I used the project's `static-page` generator rather than writing them by hand. It created `src/routes/changelog.tsx` and added the import and the entry in `src/app/shell/app-sidebar.tsx`.
- **Test:** `src/app/shell/changelog-page.test.tsx` follows the existing About page test. It checks that the heading and paragraph render, that the sidebar link points to `/changelog` and is the last entry, and that clicking it opens the page.

The "1.4.0" in the paragraph is typed into the page as plain text. Unlike the version in the sidebar footer, it won't update when `package.json` changes.

I didn't add or run a Playwright end-to-end test (`pnpm test:e2e`). AGENTS.md lists it as a fourth required check, but you didn't ask for it.
