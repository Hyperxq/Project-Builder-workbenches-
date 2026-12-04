I added the Changelog page at `/changelog`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (56 tests). I didn't run `pnpm test:e2e`, the Playwright suite that AGENTS.md also lists, and I didn't add an e2e spec for the page.

- **Page:** `src/routes/changelog.tsx` shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it, styled like the About and Help pages. I generated it with the project's `static-page` schematic.
- **Sidebar:** `src/app/shell/app-sidebar.tsx` now has a `Changelog` entry linking to `/changelog`, with the `History` icon, after About.
- **Test:** `src/app/changelog/changelog-page.test.tsx` checks the heading and paragraph. It also checks that Changelog is the last sidebar link and that clicking it opens `/changelog`.
- **About test change:** the existing About test expected About to be the last sidebar link, which is no longer true. It now checks that About comes after Help.
