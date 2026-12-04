The sidebar footer now shows `v1.4.0` under the mock indicator, and the number isn't written anywhere in the source. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (51 tests). I didn't run `pnpm test:e2e`.

**How it works**
- `vite.config.ts` reads `version` from `package.json` and passes it to the app as `__APP_VERSION__` (using Vite's `define`). It's declared in `src/vite-env.d.ts`.
- `src/app/shell/app-sidebar.tsx` shows `v{__APP_VERSION__}` in the footer, in small muted text right after `<MockIndicator />`.
- The built bundle in `dist/` contains `1.4.0`, so production builds get the version too.

**Test** (`src/app/shell/app-sidebar.test.tsx`)
- Checks that the footer shows `v<version>`. The expected value is imported from `package.json`, so a version bump won't break the test.
- Checks that the version sits next to the mock indicator. The indicator only renders when mocking is turned on, which it isn't in unit tests, so this test switches it on in the mock store and resets the store afterwards.

**Things to know**
- The version is read when Vite starts. If you edit `package.json` while `pnpm dev` is running, restart the dev server to see the new number.
- I didn't use the `sidebar-footer-text` schematic: it only adds fixed text, which would have hardcoded the version.
