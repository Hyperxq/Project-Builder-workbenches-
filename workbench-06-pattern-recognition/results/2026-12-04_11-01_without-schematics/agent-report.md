The sidebar footer now shows `v1.4.0` next to the mock indicator. The number is never written in the source: it's read from `package.json` when the app is built, so changing the version there changes the footer. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (57 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**Changes:**
- **`src/app/shell/app-version.tsx`** (new): a small `AppVersion` component that takes `version` from `package.json` and shows it as `v{version}`, in the muted footer text style. I checked the production build: the version string is in it, but the rest of `package.json` (like the dependency list) isn't.
- **`src/app/shell/app-sidebar.tsx`**: the footer is now a row with the mock indicator on the left and the version on the right. The version shows whether or not mock mode is on, since the mock indicator hides itself in builds without mocks.
- **`tsconfig.app.json`**: added `"resolveJsonModule": true` so TypeScript accepts the `package.json` import.

**Test:** `src/app/shell/app-version.test.tsx` renders the real app at `/` and checks that the sidebar shows `v<version>`. It reads the expected version from `package.json` too, so a version bump won't break it.
