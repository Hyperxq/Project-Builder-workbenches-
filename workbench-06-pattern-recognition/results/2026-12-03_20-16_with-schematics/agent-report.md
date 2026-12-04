The sidebar footer now shows `v1.4.0` next to the mock indicator. The number isn't written anywhere in the source: it's read from `package.json` when the app is built, so the footer follows when the version changes. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (55 tests). I didn't run the end-to-end tests (`pnpm test:e2e`).

**How it works**
- **`vite.config.ts`**: reads `version` from `package.json` and passes it into the app as `__APP_VERSION__`. This is used instead of importing `package.json` in the component, which would put the whole file into the app's code.
- **`src/vite-env.d.ts`**: declares `__APP_VERSION__` as a string so TypeScript accepts it.
- **`src/app/shell/app-sidebar.tsx`**: the footer is now a row with the mock indicator on the left and `v{__APP_VERSION__}` on the right, in small muted text using the theme colours. The version still shows in builds without mocks, where the mock indicator is hidden.

**Test** (`src/app/shell/app-version.test.tsx`), run against the real app:
1. The footer reads exactly `v` plus the version from `package.json`. The test reads `package.json` itself, so changing the version won't break it.
2. The version is in the sidebar, below the main navigation.

I first wrote the second test to find the mock indicator next to the version, but the indicator doesn't appear in unit tests because mocking isn't switched on there. So the test checks the version's place in the sidebar instead.

I also built the app with mocks and confirmed `v1.4.0` is in the output. I didn't use Project Builder's `sidebar-footer-text` schematic because it only adds fixed text, which would have meant copying the number into the source.
