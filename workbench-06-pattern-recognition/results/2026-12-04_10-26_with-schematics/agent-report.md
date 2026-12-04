The Changelog page is live at `/changelog`. It shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it, and the sidebar now ends with a `Changelog` entry using the `History` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (58 tests). I didn't run the e2e suite, since it wasn't in your list.

- **Page and sidebar entry:** I generated both with the project's `static-page` schematic, so the page matches the existing About and Help pages.
- **New test** (`src/features/changelog/presentation/changelog-page.test.tsx`): checks the heading and paragraph, and checks that `Changelog` is the last sidebar entry, links to `/changelog` and opens the page when clicked.
- **Changed About test:** it used to require About to be the last sidebar entry, which is no longer true. It now finds the link by its name instead. This is the same change that was made to the Help test when About was added.

The "1.4.0" in the paragraph is fixed text, as you specified. Unlike the sidebar footer, which reads the version from `package.json`, it won't update when the version changes.
