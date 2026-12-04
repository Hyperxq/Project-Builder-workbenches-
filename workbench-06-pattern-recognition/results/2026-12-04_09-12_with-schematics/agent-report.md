The Changelog page is now at `/changelog`. It shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it, and the sidebar has a `Changelog` entry with the `History` icon after About. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

- **How it was built:** I used the project's `static-page` generator. It created `src/routes/changelog.tsx` and added the sidebar entry in `src/app/shell/app-sidebar.tsx`. The output follows the same pattern as the About and Help pages.
- **New test:** `src/app/shell/changelog-page.test.tsx` checks that the heading and paragraph appear at `/changelog`. It also checks that Changelog is the last sidebar entry and that clicking it opens the page.
- **Changed test:** `about-page.test.tsx` expected About to be the last sidebar entry, so it would have broken. It now finds the About link by its label, the same fix used on the Help test when About was added.

"1.4.0" is written into the paragraph directly, which is the opposite of how the footer version works (it reads `package.json`). I did that on purpose: this note describes what the 1.4.0 release added, so it shouldn't change when the app's version goes up.
