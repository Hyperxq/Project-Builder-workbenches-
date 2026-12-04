The sidebar footer now shows `v1.4.0` under the mock indicator. The number isn't written anywhere in the source, so when `package.json` changes, the footer changes with it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (55 tests, including the new one). I didn't run the e2e tests.

**How it works:**
- **`vite.config.ts`**: reads `version` from `package.json` when the app is built or the dev server starts, and passes it in as `__APP_VERSION__` using Vite's `define`. Because of that, a version bump appears after the next build or dev-server restart, not live while the server is running.
- **`src/vite-env.d.ts`**: declares `__APP_VERSION__: string` so TypeScript knows about it.
- **`src/app/shell/app-sidebar.tsx`**: shows `v{__APP_VERSION__}` in small muted text below `<MockIndicator />`.

**Test:** `src/app/shell/app-sidebar.test.tsx` renders the real app and checks that the sidebar contains `v${version}`, with `version` imported from `package.json` itself. So the test checks the version actually comes from `package.json` rather than a fixed `1.4.0`.

The `sidebar-footer-text` schematic would have done the sidebar edit, but it only writes a fixed text string, which would have copied the number into the source. So I wrote this change by hand. It could be extended to accept an expression instead of only fixed text.
