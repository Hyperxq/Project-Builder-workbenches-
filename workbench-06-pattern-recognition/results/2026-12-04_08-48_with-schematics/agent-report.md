The sidebar footer now shows the app version as `v1.4.0`, below the mock indicator. The number is read from `package.json` when the app is built, so it isn't written anywhere in the source. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (51 tests).

**Changes**
- **`vite.config.ts`**: reads `version` from `package.json` and passes it to the app as `__APP_VERSION__`.
- **`src/vite-env.d.ts`**: declares `__APP_VERSION__` as a string so TypeScript accepts it.
- **`src/app/shell/app-sidebar.tsx`**: adds `v{__APP_VERSION__}` in muted text below `<MockIndicator />`. It shows even in builds where the mock indicator is hidden.
- **`src/app/shell/app-sidebar.test.tsx`** (new): renders the real app and checks that `v<version>` appears in the sidebar. The test reads the expected version from `package.json` too, so bumping the version won't break it.

To check the footer follows `package.json`, I briefly changed the version to `9.9.9`. The built app contained `9.9.9` and the new test still passed; then I put `1.4.0` back, and `package.json` is unchanged.

The version is read when the app is built or the dev server starts, so after a bump you need to restart `pnpm dev`.

I didn't use the existing `sidebar-footer-text` schematic, because it can only add fixed text and the version has to be read from `package.json`. I didn't run `pnpm test:e2e`.
