The sidebar footer now shows the app version as `v1.4.0`, under the mock indicator, and the number comes from `package.json`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (10 test files, 54 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

**How it works:**
- **`vite.config.ts`** reads `version` from `package.json` and passes it to the app as a build-time constant, `__APP_VERSION__`. Only the version string goes into the build, not the rest of `package.json`. Tests run through the same Vite config, so they get the same value.
- **`src/vite-env.d.ts`** declares the constant's type so TypeScript accepts it.
- **`src/app/shell/app-sidebar.tsx`** shows `v{__APP_VERSION__}` in the footer as small, muted text styled like the mock indicator.

**Test:** the new `src/app/shell/app-version.test.tsx` renders the real app at `/`. It reads the version from `package.json` and checks that `v<version>` appears inside the sidebar, so it will still pass after a version bump.

**One thing to know:** the version is baked in when the dev server or build starts. After changing `package.json`, restart the dev server or rebuild to see the new number.

I didn't use a Project Builder schematic. The nearest one, `sidebar-footer-text`, only adds fixed text, which would have meant writing the number into the source.
