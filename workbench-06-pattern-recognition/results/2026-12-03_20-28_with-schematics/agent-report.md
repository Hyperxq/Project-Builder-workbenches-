The sidebar footer now shows `v1.4.0` under the mock indicator, and the number is read from `package.json` when the app is built, not written into the source. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (53 tests). I didn't run the e2e suite, which AGENTS.md lists as a fourth gate.

**How it works**
- **`vite.config.ts`**: reads `package.json` and passes its `version` into the app as a build-time constant, `__APP_VERSION__`.
- **`src/vite-env.d.ts`**: declares the type of `__APP_VERSION__` for TypeScript.
- **`src/app/shell/app-sidebar.tsx`**: renders `v{__APP_VERSION__}` in the footer next to `<MockIndicator />`.

To check it follows `package.json`, I temporarily changed the version to `9.9.9`, rebuilt, and found `9.9.9` in the built bundle. I then put `package.json` back as it was.

**Test** (`src/app/app-version.test.tsx`) renders the real app and has two checks:
1. The footer shows `v<version>`. The test imports the expected number from `package.json` instead of hardcoding `1.4.0`, so it keeps passing when the version changes.
2. The version sits in the same footer block as the mock indicator. The indicator isn't shown in tests by default because mock mode isn't started there, so this test switches it on and resets it afterwards.

I didn't use the `sidebar-footer-text` schematic because it only inserts a fixed piece of text, which would have meant copying the number into the source. I used the same footer markup it produces.
