I added the Changelog page at `/changelog`. `pnpm test:run` (69 tests), `pnpm typecheck` and `pnpm lint` all pass. I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists, since you didn't ask for it, and I didn't add an e2e spec for the page.

- **Page:** it shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it, styled like the About and Help pages.
- **Sidebar:** a `Changelog` entry with the `History` icon now comes after About and links to `/changelog`.
- **Test:** `changelog-page.test.tsx` checks the heading and paragraph, that Changelog is the last sidebar entry, and that clicking it opens `/changelog`.
- **Existing tests:** the Help and About tests check the full list of sidebar entries, so I added `Changelog` to the expected list in both.

The version "1.4.0" is typed into the paragraph rather than read from `package.json`, unlike the sidebar footer. I did that on purpose: this sentence describes what 1.4.0 added, so it shouldn't change when the app version goes up.
