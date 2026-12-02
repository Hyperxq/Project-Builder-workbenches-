The Changelog page is live at `/changelog`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (54 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

- **Page:** `src/routes/changelog.tsx` shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it. It has the same layout as the About and Help pages.
- **Sidebar:** a `Changelog` entry with the `History` icon now comes after About and links to `/changelog`.
- **Test:** `src/app/shell/changelog.test.tsx` checks that the heading and paragraph render. It also checks that the sidebar entries are in the right order and that clicking Changelog opens the page.
- **Existing test changed:** `about.test.tsx` checks the full list of sidebar entries, so I added `Changelog` to the list it expects.

I generated the page and sidebar entry with the project's `static-page` schematic rather than writing them by hand.

The version number "1.4.0" is written directly into the paragraph. The sidebar footer reads its version from `package.json`, but this paragraph won't change when the version does.
