The Changelog page is live at `/changelog`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests). I didn't run `pnpm test:e2e`, which AGENTS.md lists as a fourth gate.

- **Page:** `src/routes/changelog.tsx` shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it. I generated it with the project's `static-page` schematic, so it matches the Help and About pages.
- **Sidebar:** a `Changelog` entry with the `History` icon now comes last, after About.
- **Test:** `src/app/changelog-page.test.tsx` checks that the heading and paragraph render in the right order. It also checks that the sidebar entry is last, links to `/changelog`, and opens the page when clicked.
- **Existing test changed:** the About test checked that About was the last sidebar entry, which is no longer true. It now checks that About comes right after Help, the same way the Help test checks its position.

The "1.4.0" in the paragraph is fixed text, as you wrote it. Unlike the version in the sidebar footer, it won't update when `package.json` changes, which suits a changelog entry.
