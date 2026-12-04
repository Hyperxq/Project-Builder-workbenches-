The sidebar footer now shows `v1.4.0` next to the mock indicator, and the number comes from `package.json` rather than being written into the source. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (7 test files, 48 tests). I didn't run the end-to-end tests (`pnpm test:e2e`).

**How it works:**
- **`vite.config.ts`** reads `package.json` when Vite starts and passes the version into the app as a build-time constant, `__APP_VERSION__`. Only the version string ends up in the app bundle (I checked the build output), not the rest of `package.json`.
- **`src/vite-env.d.ts`** tells TypeScript that `__APP_VERSION__` exists and is a string.
- **`src/app/shell/app-sidebar.tsx`**: the footer is now one row, with the mock indicator taking the free space and `v{__APP_VERSION__}` in small grey text on the right. The version still shows in builds without mocks, where the indicator isn't rendered.

**Test:** `src/app/app-version.test.tsx` renders the real app and checks that the sidebar shows `v` plus the version. It reads the expected number from `package.json` too, so a version bump won't break it.

The version is read only when Vite starts. A running dev server won't pick up a `package.json` change until you restart it; every new build gets the current number.
