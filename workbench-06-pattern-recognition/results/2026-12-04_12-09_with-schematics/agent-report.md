The sidebar footer now shows the app version, `v1.4.0`, under the mock indicator. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (50 tests, including the new one). I didn't run the e2e tests.

**How it works:**
- **`vite.config.ts`**: reads `version` from `package.json` when Vite starts and passes it to the app as `__APP_VERSION__`. The number isn't written anywhere in the source, so changing `package.json` changes the footer. Only the version string gets into the app, not the rest of `package.json`. A running `pnpm dev` server needs a restart to show a new version.
- **`src/vite-env.d.ts`**: declares `__APP_VERSION__` as a string so TypeScript knows about it.
- **`src/app/shell/app-sidebar.tsx`**: the footer shows `v{__APP_VERSION__}` in small grey text, using the theme's colour classes.

**Test:** `src/app/shell/app-version.test.tsx` renders the real app and checks that the sidebar contains `v<version>`. It gets the expected value by reading `package.json` itself rather than typing the number, so it won't need editing when the version changes.

I didn't use the `sidebar-footer-text` schematic because it only adds fixed text, and this needs to come from `package.json`.
