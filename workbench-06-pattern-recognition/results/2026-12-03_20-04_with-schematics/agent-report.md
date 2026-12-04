The sidebar footer now shows `v1.4.0` under the mock indicator, and the number isn't written anywhere in the source. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (61 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**How it works**
- `src/app/shell/app-sidebar.tsx` imports `version` from `package.json` and renders `v{version}` in muted small text below the mock indicator. When `package.json` changes, the footer changes with it.
- I checked the production build: only the version string ends up in the bundle, not the rest of `package.json` (dependency lists and so on).
- To allow that import, I added `"resolveJsonModule": true` to `tsconfig.app.json`.

**Test:** `src/app/shell/app-sidebar.test.tsx` renders the real app at `/` and checks that the sidebar shows `v<version>`. The test reads the expected number from `package.json` too, so it won't need updating on a version bump.

I didn't use the project's `sidebar-footer-text` schematic. It only inserts a fixed text string, which would have copied the number into the source, so I made the change by hand.
