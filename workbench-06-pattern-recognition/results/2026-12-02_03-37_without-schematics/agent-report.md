The sidebar footer now shows the app version as `v1.4.0`, to the right of the mock indicator. The number isn't written anywhere in `src`: it's read from `package.json` when the app is built, so changing the version there updates the footer. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (7 test files, 50 tests). I didn't run `pnpm test:e2e`, the fourth gate listed in `AGENTS.md`.

**How it works:**
- **`vite.config.ts`**: reads `version` from `package.json` and provides it to the app as `__APP_VERSION__`. Only the version string goes into the bundle, not the rest of the file. I checked the built bundle and it contains `1.4.0`.
- **`src/vite-env.d.ts`**: declares `__APP_VERSION__` as a string so TypeScript accepts it.
- **`src/app/shell/app-sidebar.tsx`**: the footer puts the mock indicator and a muted `v{__APP_VERSION__}` label side by side.

**Test:** the new `src/app/shell/app-sidebar.test.tsx` renders the real app at `/`. It checks that the sidebar shows `v` followed by whatever version is in `package.json`, so it still passes after a version bump.

The mock indicator only appears when mock mode is on. When it's off, the footer shows just the version, aligned to the right. I gave the version label a `data-testid="app-version"` so the test can find it.
