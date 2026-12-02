I added the Changelog page at `/changelog`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (53 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

**How it was built:** I generated the page with the project's `default:static-page` schematic, after a dry run confirmed it would make exactly these changes:
- **`src/routes/changelog.tsx`**: a heading reading `Changelog` with "Version 1.4.0 adds author profiles." below it, laid out like the About and Help pages.
- **`src/app/shell/app-sidebar.tsx`**: a `Changelog` entry linking to `/changelog` with the `History` icon, after About at the end of the list.

**Test:** `src/test/changelog-page.test.tsx` loads the real app and checks that the page shows the heading and paragraph. It also checks that the sidebar link is the last entry, points to `/changelog`, and opens the page when clicked.

**One other test changed:** the About test required About to be the last sidebar entry, so it failed once Changelog was added. I changed it to check that About comes after Help instead. The Help test had already dropped its "last entry" check when About was added.

The version number "1.4.0" is typed into the page text. I left it that way on purpose: the sidebar footer reads the current version from `package.json`, but this sentence describes what version 1.4.0 added, so it shouldn't change when the version does.
