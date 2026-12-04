The Changelog page is now at `/changelog`. It shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it. The sidebar has a `Changelog` entry with the `History` icon, after the existing entries. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass.

I generated the page and sidebar entry with the project's `static-page` schematic (`default:static-page`). I previewed what it would write first, and it matched the request, so the code follows the same pattern as the Help and About pages:
- `src/routes/changelog.tsx`: the new page.
- `src/app/shell/app-sidebar.tsx`: one added sidebar line and the `History` import.

The test is in `src/routes/-changelog.test.tsx`, modelled on the About page's test. It checks that the page shows the heading and paragraph. It also checks that the sidebar link points to `/changelog`, is the last entry in the sidebar, and opens the page when clicked.

The version number is written directly into the paragraph, unlike the sidebar footer, which reads it from `package.json`. That's deliberate: this paragraph describes what 1.4.0 added, so it should stay the same when the version changes.
