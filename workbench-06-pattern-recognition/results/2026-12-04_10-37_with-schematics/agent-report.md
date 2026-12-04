The sidebar footer now shows `v1.4.0` under the mock indicator. The number isn't written anywhere in the source: the sidebar imports `version` from `package.json`, so if you change the version there, the footer changes with it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (50 tests). I didn't run the e2e tests (`pnpm test:e2e`), since you didn't ask for them.

**Changes:**
- `src/app/shell/app-sidebar.tsx`: imports `version` from `package.json` and renders `v{version}` in the footer, styled like other muted footer text.
- `tsconfig.app.json`: turned on `resolveJsonModule`, which TypeScript needs to allow importing a JSON file.
- `src/app/shell/app-sidebar-version.test.tsx` (new), with two tests that run against the real app:
  1. The sidebar shows `v` plus the version. The test reads the expected value from `package.json` too, so it doesn't need updating when the version changes.
  2. The version label sits in the same footer block as the mock indicator.

**Things to know:**
- The mock indicator only appears when mocking is on, and it's off in unit tests. The second test turns it on through the mock store and resets it afterwards.
- I didn't use the project's `sidebar-footer-text` schematic. It inserts a fixed string into the source, which would have meant copying the version number in.
