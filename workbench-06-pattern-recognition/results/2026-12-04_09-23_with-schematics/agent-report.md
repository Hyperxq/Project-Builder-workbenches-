The sidebar footer now shows `v1.4.0` below the mock indicator, and the number comes from `package.json` rather than being written into the source. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (61 tests). I didn't run `pnpm test:e2e`, the fourth gate in AGENTS.md.

**How it works**
- `vite.config.ts` reads `package.json` and passes its `version` into the app as a build-time constant, `__APP_VERSION__`. Only the version string reaches the app, not the rest of the file.
- `src/vite-env.d.ts` declares the constant's type for TypeScript.
- `src/app/shell/app-sidebar.tsx` renders `v{__APP_VERSION__}` under `<MockIndicator />`, styled like the other small footer text.

**Test:** `src/app/app-version.test.tsx` renders the real app and checks that the sidebar shows `v` followed by the version it reads from `package.json`, so the test also needs no change when the version does.

**Checking that it follows `package.json`:** I temporarily set the version to `9.9.9` and rebuilt, and the built app contained `9.9.9`. I then set it back to `1.4.0`, and `package.json` has no changes left.

I didn't use the `sidebar-footer-text` schematic because it only writes a fixed piece of text, which would have meant typing the version number into the code.

The version only updates when the app is rebuilt or the dev server restarts, not while the dev server is running.
