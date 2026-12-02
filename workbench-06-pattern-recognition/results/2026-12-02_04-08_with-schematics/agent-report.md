The Changelog page is live at `/changelog`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests across 8 files). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

- **Page:** I generated it with the project's `static-page` schematic. It created `src/routes/changelog.tsx`, which shows the `Changelog` heading and the line "Version 1.4.0 adds author profiles."
- **Sidebar:** The schematic also added a `Changelog` entry with the `History` icon at the end of the list, after About, in `src/app/shell/app-sidebar.tsx`.
- **Test:** The new test is `src/app/changelog-page.test.tsx`, written to match the existing About page test. It checks that the heading and paragraph show up, that Changelog is the last sidebar entry, and that clicking it opens `/changelog`.
- **Change to an existing test:** The About test assumed About was the last sidebar entry, which is no longer true. It now checks that About comes right after Help. The Help test was changed the same way when About was added.

The version number in the paragraph is typed into the page. That's deliberate: unlike the footer, which reads the current version from `package.json`, this is a record of one past release and shouldn't change with future versions.
