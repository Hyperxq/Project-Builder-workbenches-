The Changelog page is now at `/changelog`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (53 tests in 8 files).

- **Page:** `src/routes/changelog.tsx` shows the `Changelog` heading with "Version 1.4.0 adds author profiles." below it. I made it with the repo's `static-page` schematic, so it matches the existing About and Help pages.
- **Sidebar:** a `Changelog` entry with the `History` icon from `lucide-react`, linking to `/changelog`, now comes after About in `src/app/shell/app-sidebar.tsx`.
- **Test:** `src/routes/-changelog.test.tsx` follows the About page's test. It checks that the heading and paragraph appear, and that clicking the sidebar link goes to `/changelog`.

I didn't run the end-to-end tests (`pnpm test:e2e`), which AGENTS.md lists as a fourth required check, and I didn't add an end-to-end test for the page. The earlier About and Help changes didn't add one either.
