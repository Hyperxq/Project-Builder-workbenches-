The Changelog page is live at `/changelog`, and the sidebar has a `Changelog` entry with the `History` icon, placed after About. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (54 tests). I didn't run the fourth project check, `pnpm test:e2e`, and I didn't add a Playwright spec for the page; the earlier About page didn't have one either.

- **Page:** `src/features/changelog/presentation/changelog-page.tsx` shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it. It uses the same layout as the About and Help pages.
- **Route:** `src/routes/changelog.tsx` connects the page to `/changelog`. The route list file (`routeTree.gen.ts`) rebuilds itself and isn't in git, so it doesn't show up in the changes.
- **Sidebar:** I added one line to the nav list in `src/app/shell/app-sidebar.tsx`.
- **Tests:** `changelog-page.test.tsx` checks that the heading and paragraph appear. It also checks that the last sidebar link is `Changelog`, points to `/changelog`, and opens the page when clicked.
- **Change to an existing test:** the About test used to check that About was the last sidebar entry, which is no longer true. It now finds the About link by name, the same way the Help test was updated when About was added.

The version `1.4.0` is typed directly into the paragraph rather than read from `package.json` like the sidebar footer. A changelog line describes one specific release, so it shouldn't change when the version number goes up.
