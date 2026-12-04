The sidebar footer now shows the app version, `v1.4.0` today, on a line under the mock indicator. The number isn't written anywhere in the source: when the app is built, the version is read from `package.json`, so the footer changes whenever that file does. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (52 tests). I didn't run `pnpm test:e2e`, the fourth check listed in AGENTS.md.

**How it works**
- **`vite.config.ts`**: reads `version` from `package.json` and makes it available to the app's code as `__APP_VERSION__`. Tests use the same config, so they see the same value.
- **`src/vite-env.d.ts`**: tells TypeScript that `__APP_VERSION__` exists and is a string.
- **`src/app/shell/app-sidebar.tsx`**: adds `<p className="mt-2 text-xs text-muted-foreground">v{__APP_VERSION__}</p>` after `<MockIndicator />`, styled like other footer text.

**Test**: the new file `src/app/shell/app-version.test.tsx` renders the real app and checks that the sidebar footer contains `v<version>`. It reads the version from `package.json` itself rather than hard-coding `1.4.0`, so it won't break when the version changes. To confirm, I temporarily changed the version to `9.9.9`, and the test still passed with the new value; I then put it back to `1.4.0`.

The project has a ready-made generator for footer text (`sidebar-footer-text`), but it only inserts fixed text, so it couldn't show a value read from `package.json`. I wrote the change by hand using the same markup it produces.
