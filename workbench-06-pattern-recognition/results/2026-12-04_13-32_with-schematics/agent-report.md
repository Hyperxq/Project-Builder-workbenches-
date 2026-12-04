The sidebar footer now shows `v1.4.0` below the mock indicator. The number is read from `package.json` when the app is built, so the footer will change whenever that file's version changes. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (50 tests). I didn't run the e2e suite (`pnpm test:e2e`).

- **The change:** `src/app/shell/app-sidebar.tsx` imports only `version` from `package.json` and shows it as `v{version}`. I checked the production build: it contains the version number but not the rest of `package.json`, such as the dependency list.
- **The test:** `src/app/shell/app-sidebar.test.tsx` renders the real app and checks that the sidebar shows `v` followed by the version it reads from `package.json` at run time. If you bump the version, the test still passes without edits.

There's a `sidebar-footer-text` schematic for this kind of change, but it only writes a fixed line of text, which would have meant typing the number into the source. So I wrote the change by hand using the same markup the schematic produces.
