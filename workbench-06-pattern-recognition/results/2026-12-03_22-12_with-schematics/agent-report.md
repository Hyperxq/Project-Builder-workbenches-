The sidebar footer now shows `v1.4.0` under the mock indicator, and the number isn't written anywhere in the source. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**How it works:**
- `vite.config.ts` reads `package.json` when the app builds and makes its `version` available to the code as `__APP_VERSION__`. Only the version string ends up in the bundle, not the rest of `package.json`.
- `src/vite-env.d.ts` declares that value so TypeScript accepts it.
- `src/app/shell/app-sidebar.tsx` shows it in the footer as `v{__APP_VERSION__}`, in the same muted small text as the rest of the footer. It sits beside the mock indicator rather than inside it, so it still appears in builds where the mock indicator is hidden.

**Test:** `src/app/shell/app-sidebar.test.tsx` renders the whole app and checks that the sidebar contains `v<version>`. It takes the expected number from `package.json` too, so it keeps passing when the version is bumped.

When `package.json` changes, the footer updates on the next build or dev-server restart, not while the dev server is running.

I didn't use the existing `sidebar-footer-text` schematic: it can only add a fixed line of text, which would have meant writing the number into the source.
