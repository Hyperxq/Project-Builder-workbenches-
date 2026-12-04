The About page is live at `/about`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (40 tests). I didn't run the e2e tests, and I didn't add an e2e spec.

- **Page:** `src/routes/about.tsx` shows the `About` heading with "This admin manages the authors of the catalogue." below it, styled the same way as the Help page. I created it with the project's `static-page` generator, which made this file and also added the sidebar entry.
- **Sidebar:** `About` is now the last entry, linking to `/about` with the `Info` icon.
- **Test:** `src/app/shell/about-page.test.tsx` checks that the heading and paragraph appear. It also checks that About is the last sidebar link and that clicking it opens `/about`.
- **Help page test changed:** it used to check that Help was the last sidebar link, so adding About would have broken it. It now finds the Help link by its name, and still checks the link address and that clicking it opens `/help`.
