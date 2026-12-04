The sidebar footer now shows `v1.4.0` below the mock indicator, and the number isn't written anywhere in the source. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (54 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

**How it works:**
- `vite.config.ts` reads `version` from `package.json` when the app is built or the dev server starts, and passes it in as a constant called `__APP_VERSION__`. Only the version string ends up in the app, not the rest of `package.json`.
- `src/vite-env.d.ts` declares that constant so TypeScript accepts it.
- `src/app/shell/app-sidebar.tsx` adds the line `v{__APP_VERSION__}` under `<MockIndicator />`, styled the same as other footer text.

When `package.json` changes, the footer follows on the next build or dev-server restart. A version bump is not hot-reloaded while the dev server is running.

**Test:** `src/app/sidebar-version.test.tsx` renders the real app. It takes the expected value from `package.json` itself, so a version bump doesn't break it. It checks that `v<version>` appears in the sidebar, inside the footer and not in the navigation. I first tried to check that it sits next to the mock indicator, but that button doesn't render in unit tests because mock mode isn't switched on there. The version line itself shows either way.

I didn't use the existing `sidebar-footer-text` code generator, because it can only add a fixed line of text, which would have put the number in the source.
