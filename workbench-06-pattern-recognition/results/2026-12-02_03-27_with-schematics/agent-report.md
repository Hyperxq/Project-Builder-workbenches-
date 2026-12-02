The Changelog page is live at `/changelog`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 46 tests across 8 files. I didn't run `pnpm test:e2e`, the fourth check listed in `AGENTS.md`, and I added no e2e spec, the same as the earlier About page.

- **Page:** `src/routes/changelog.tsx` shows an `h1` reading "Changelog" and the paragraph "Version 1.4.0 adds author profiles." below it. I generated it, and the sidebar entry, with the project's existing `static-page` schematic, so it matches the Help and About pages.
- **Sidebar:** `Changelog` is now the last entry in `src/app/shell/app-sidebar.tsx`, linking to `/changelog` with the `History` icon from `lucide-react`.
- **Test:** `src/app/changelog/changelog-page.test.tsx` checks that the page shows the heading and paragraph. It also checks that Changelog is the last sidebar link, points to `/changelog`, and opens the page when clicked.

The number 1.4.0 is typed into the page text. The sidebar footer reads its version from `package.json`, but I left this one fixed because a changelog entry describes one past release. When `package.json` moves to a new version, this line will still say 1.4.0.
