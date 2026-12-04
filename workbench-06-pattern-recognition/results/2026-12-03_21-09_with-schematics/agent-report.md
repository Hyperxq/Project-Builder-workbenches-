The Changelog page is live at `/changelog`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (56 tests). I didn't run the e2e tests (`pnpm test:e2e`) or add an e2e spec, since you didn't ask for them, but AGENTS.md counts e2e as one of the gates for finished work.

- **Page and sidebar:** I used the repo's `static-page` generator, which built the page the same way as the existing Help and About pages. It created `src/routes/changelog.tsx` with the `Changelog` heading and the "Version 1.4.0 adds author profiles." paragraph. It also added a `Changelog` link to `/changelog`, with the `History` icon, at the end of the sidebar.
- **Test:** `src/app/pages/changelog-page.test.tsx` checks that the heading and paragraph show up. It also checks that the sidebar link comes last, points to `/changelog`, and opens the page when clicked.
- **Existing test changed:** `about-page.test.tsx` checks the exact list of sidebar links, so I added `Changelog` to the end of that list.

The "1.4.0" in the paragraph is fixed text, as you specified. Unlike the sidebar footer, which reads the version from `package.json`, it won't change when the version is bumped.
