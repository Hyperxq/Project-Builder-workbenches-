I added the Changelog page at `/changelog`. It shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it, and the sidebar has a new last entry, `Changelog`, with the `History` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (52 tests).

- **Page and sidebar:** I generated both with the project's `static-page` schematic. It created `src/routes/changelog.tsx` and added one line to the sidebar list in `src/app/shell/app-sidebar.tsx`.
- **New test:** `src/app/shell/changelog-page.test.tsx` checks that the heading and paragraph render, and that the last sidebar entry links to `/changelog` and opens the page when clicked.
- **About test change:** the About page's test assumed About was the last sidebar entry, which stopped being true. I changed it to find the About link by its name instead.

The version number in the paragraph is typed in as text. Unlike the sidebar footer, it won't change when `package.json` changes, which seems right for a changelog entry.
