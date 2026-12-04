The Changelog page is at `/changelog`, and the sidebar now has a `Changelog` entry with the `History` icon, after About. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (54 tests). I didn't run the e2e tests (`pnpm test:e2e`).

- **Page and sidebar:** I generated both with the project's existing `static-page` schematic, so the page matches the Help and About pages. It adds `src/routes/changelog.tsx` and one line in `src/app/shell/app-sidebar.tsx`.
- **New test:** `src/app/shell/changelog-page.test.tsx` checks that the heading and paragraph appear. It also checks that the sidebar link is last, points to `/changelog`, and opens the page.
- **Changed test:** the About page test listed the exact sidebar entries, so I added `Changelog` to that list.

The version "1.4.0" is written directly into the paragraph, unlike the sidebar footer, which reads the version from `package.json`. That's deliberate: a changelog line describes a past release, so it shouldn't change when the version is bumped.
