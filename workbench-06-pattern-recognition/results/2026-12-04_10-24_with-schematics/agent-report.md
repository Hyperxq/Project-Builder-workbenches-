The sidebar footer now shows `v1.4.0` below the mock indicator, and the number isn't written anywhere in the source. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (56 tests). I didn't run the e2e gate (`pnpm test:e2e`), since you didn't ask for it.

**How it works**
- `vite.config.ts` reads `version` from `package.json` when Vite starts and passes it to the app as a constant, `__APP_VERSION__`. Changing the version in `package.json` updates the footer on the next build or dev-server start. This also means the page only gets the version string, not the rest of `package.json` (such as the dependency list). The built bundle does contain `v1.4.0`.
- `src/vite-env.d.ts` declares the constant's type.
- `src/app/shell/app-version.tsx` is a small component that shows `v{__APP_VERSION__}` in muted text, styled with the theme's colour tokens.
- `src/app/shell/app-sidebar.tsx` puts it in the footer below `<MockIndicator />`. The version still shows in builds without mocking, where the indicator isn't rendered.

**Test:** `src/app/shell/app-version.test.tsx` renders the real app and checks that the sidebar shows `v<version>`. It reads the expected version from `package.json` itself rather than hardcoding `1.4.0`, so it will keep passing after a version bump.

I didn't use a Project Builder schematic: the closest one, `sidebar-footer-text`, only adds a fixed line of text, which would have meant copying the number into the source.
