The sidebar footer now shows `v1.4.0` under the mock indicator. The number isn't written anywhere in the source, so when `package.json` changes, the footer changes with it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (55 tests); I didn't run `pnpm test:e2e`.

**How it works**
- **`vite.config.ts`**: reads `version` from `package.json` when Vite starts and passes it into the code as `__APP_VERSION__`. Tests use the same config, so they get the same value.
- **`src/vite-env.d.ts`**: declares `__APP_VERSION__` as a string so TypeScript accepts it.
- **`src/app/shell/app-sidebar.tsx`**: shows `v{__APP_VERSION__}` in the footer, styled like the other footer text.

Because the version is filled in when the app starts or is built, a version change takes effect on the next build or dev-server restart, not live while it's running.

**Test:** `src/app/shell/app-version.test.tsx` loads the real app at `/`, reads the version from `package.json` and checks the sidebar shows `v<version>`. It doesn't hardcode `1.4.0`, so it keeps passing when the version changes.

I didn't use the project's `sidebar-footer-text` generator because it can only insert fixed text, which would have copied the number into the source.
