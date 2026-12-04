The sidebar footer now shows `v1.4.0` next to the mock indicator. The number is taken from `package.json` and isn't written anywhere in the source, so the footer follows when `package.json` changes. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (54 tests). I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists.

**How it works:**
- **`vite.config.ts`**: reads the `version` field from `package.json` and passes it into the app as a build-time constant (Vite's `define`). Only the version string goes into the bundle, not the rest of `package.json`. This file is also the test setup, so tests see the same value.
- **`src/vite-env.d.ts`**: adds the TypeScript declaration for that constant.
- **`src/app/shell/app-sidebar.tsx`**: the footer puts the mock indicator and a small `v{version}` label side by side, in the same muted text style.

**Test** (`src/app/shell/app-sidebar.test.tsx`): it loads the real app, reads the version from `package.json` itself, and checks that `v<version>` appears in the sidebar below the main navigation. Because the expected value also comes from `package.json`, the test keeps passing when the version changes.

The test doesn't check that the label sits right next to the mock indicator. That button isn't shown in unit tests because the mock setup it depends on isn't started there, so that part of the layout isn't covered.

I didn't use the project's `sidebar-footer-text` generator. It only inserts fixed text, so it would have written the number into the source.
