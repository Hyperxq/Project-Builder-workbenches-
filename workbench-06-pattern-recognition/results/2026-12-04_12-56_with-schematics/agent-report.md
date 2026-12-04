The Changelog page is now at `/changelog`, and the sidebar has a `Changelog` entry with the `History` icon as the last item. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (53 tests in 11 files). I didn't run the e2e suite, `pnpm test:e2e`, which AGENTS.md also lists as a gate.

- **Page and sidebar:** I generated these with the project's `static-page` schematic. It created `src/routes/changelog.tsx`, with the `Changelog` heading and the paragraph "Version 1.4.0 adds author profiles.", and added the sidebar line in `src/app/shell/app-sidebar.tsx`. The project's `builder validate` check reported no problems.
- **New test (`src/app/shell/changelog-page.test.tsx`):** it checks that the heading and paragraph appear, that the sidebar link points to `/changelog` and is the last entry, and that clicking it opens the page.
- **Existing About test:** it checked that About was the last sidebar link, which is no longer true. It now checks that About comes right after Help, the same change made to the Help test when About was added.

The version number "1.4.0" is written into the page text exactly as you gave it. The sidebar footer reads the version from `package.json`, but this paragraph won't change when that version changes. That seems right for a changelog entry, which describes a past release.
