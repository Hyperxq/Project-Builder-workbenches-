The sidebar footer now shows `v1.4.0` under the mock indicator. The number is read from `package.json` when the app is built, so changing the version there changes the footer. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (50 tests, including the new one). I didn't run `pnpm test:e2e` because you didn't ask for it.

**How it works:**
- **`vite.config.ts`**: reads `package.json` and passes only its `version` into the app as `__APP_VERSION__`, so the rest of the file stays out of the browser bundle.
- **`src/vite-env.d.ts`**: tells TypeScript that `__APP_VERSION__` exists and is a string.
- **`src/app/shell/app-sidebar.tsx`**: displays `v{__APP_VERSION__}` in muted small text. It's a separate line from the mock indicator, so it still shows in builds without mocks, where the indicator is hidden.

**Test:** `src/app/shell/app-version.test.tsx` renders the real app at `/` and checks the footer shows `v<version>`. The expected value comes from importing `package.json`, so bumping the version won't break the test.

`1.4.0` doesn't appear anywhere in `src`, `mocks` or `e2e`. I didn't use the `sidebar-footer-text` schematic because it only adds fixed text, and this line has to follow `package.json`.

The version only updates when the app is rebuilt or the dev server restarts. A running dev server won't pick up a `package.json` edit until it restarts.
