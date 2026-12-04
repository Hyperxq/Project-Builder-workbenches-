The sidebar footer now shows `v1.4.0` next to the mock indicator. The number comes from `package.json` and isn't written anywhere in the source. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (61 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

**How it works**
- **`vite.config.ts`**: reads `version` from `package.json` when the app builds or the dev server starts, and makes it available to the app as a constant, `__APP_VERSION__`. Change `package.json` and the footer follows on the next build or dev-server restart. Only the version string goes into the bundle, not the rest of `package.json`.
- **`src/vite-env.d.ts`**: declares the constant's type for TypeScript.
- **`src/app/shell/app-sidebar.tsx`**: the footer is now a row with the mock indicator on the left and the version on the right, in small muted text.

**Test (`src/app/shell/app-version.test.tsx`)**
- One test checks that the sidebar shows `v<version>`. It takes the expected number from `package.json` itself, so a version bump won't break it.
- The other checks that the version sits in the same footer as the mock indicator. The indicator normally hides itself in tests because mock mode isn't switched on there, so this test switches it on and restores the setting afterwards.

No existing generator in the workspace fitted this change, so I wrote it by hand.
