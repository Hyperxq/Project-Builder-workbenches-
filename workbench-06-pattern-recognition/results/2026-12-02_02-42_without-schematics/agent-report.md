The sidebar footer now shows `v1.4.0` to the right of the mock indicator. The number comes straight from `package.json`, so the footer will follow it when it changes. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (67 tests), and the new test is among them. I didn't run `pnpm test:e2e`.

**Changes:**
- **`src/app/shell/app-sidebar.tsx`**: imports `version` from `package.json` and shows it as `v{version}` in small muted text in the footer, in the same row as the mock indicator. I checked the production build: only the version string ends up in the code, not the rest of `package.json`.
- **`tsconfig.app.json`**: added `"resolveJsonModule": true`, a TypeScript setting that allows importing a JSON file.
- **`src/app/shell/app-version.test.tsx`** (new): renders the real app and checks that the footer reads `v` followed by the version in `package.json`. It reads the version from the file rather than hardcoding `1.4.0`, so it won't break on a version bump.

The version text has a `data-testid="app-version"` attribute so the test can find it.
