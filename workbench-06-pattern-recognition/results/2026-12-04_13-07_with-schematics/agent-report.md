The sidebar footer now shows `v1.4.0` under the mock indicator. The number isn't written anywhere in the source, so when `package.json` changes, the footer changes with it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (52 tests). I didn't run the e2e tests, since you didn't ask for them.

**How the version gets in:** `vite.config.ts` reads the `version` field from `package.json` when the app builds and puts it in place of a constant, `__APP_VERSION__`. That constant is declared in `src/vite-env.d.ts`, and the footer in `app-sidebar.tsx` shows it as `v{__APP_VERSION__}`. Only the version string ends up in the app, not the rest of `package.json`.

**Test:** `src/app/shell/app-version.test.tsx` loads the real app and checks that `v<version>` appears in the sidebar footer, right after the navigation. It also takes the expected number from `package.json`, so it won't need editing when the version changes.

- **Test coverage gap:** the mock indicator doesn't appear in unit tests because mock mode isn't switched on there. So the test checks that the version is in the footer block, not that it sits next to the indicator.
- **Builder schematic:** the project has a schematic for adding text to the sidebar footer, but I wrote the change by hand. That schematic can only insert a fixed piece of text, which would have meant copying the number into the source.
