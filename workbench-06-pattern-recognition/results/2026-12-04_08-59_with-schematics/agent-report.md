The sidebar footer now shows `v1.4.0` under the mock indicator. The number comes from `package.json` and isn't written into the source, so the footer will follow when the version changes. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (51 tests). I didn't run the e2e tests.

**Changes:**
- **`src/app/shell/app-sidebar.tsx`**: imports only `version` from `package.json` and shows it as `v{version}` in small muted text below `<MockIndicator />`. The production build includes just the version number, not the rest of `package.json` (such as the dependency lists).
- **`src/app/shell/app-sidebar.test.tsx`** (new): renders the real app at `/`, reads the version from `package.json`, and checks that `v<version>` appears in the sidebar. Because the test also reads the file, it will still pass after a version bump.

I didn't use the project's `sidebar-footer-text` schematic. It only writes fixed text into the footer, so it would have copied the version number into the source.
