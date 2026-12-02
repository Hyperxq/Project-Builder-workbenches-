The sidebar footer now shows `v1.4.0` under the mock indicator. The number isn't written anywhere in the source: it's read from `package.json` when the app is built, so the footer follows that file when it changes. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (51 tests).

**How it works**
- `vite.config.ts` reads `version` from `package.json` and passes it to the app as `__APP_VERSION__`. Only the version string ends up in the built app, not the rest of `package.json` — I checked the build output.
- `src/vite-env.d.ts` declares `__APP_VERSION__` so TypeScript knows about it.
- `src/app/shell/app-sidebar.tsx` shows `v{__APP_VERSION__}` in small muted text in the footer, below `<MockIndicator />`.

**Test:** `src/app/shell/app-version.test.tsx` gets the expected version by reading `package.json` too, then checks that `v<version>` appears in the sidebar footer on `/` and on `/authors`. If the version changes, the test still passes without edits.

**Worth knowing:**
- The version is fixed when the app is built or the dev server starts, so after changing `package.json` you need to rebuild or restart the dev server to see the new number.
- The version shows whether or not mock mode is on. In builds without mocking, the mock indicator is hidden and the version is the only thing in the footer.
- I added a `data-testid="sidebar-footer"` to the footer element so the test can find it.
- I didn't run `pnpm test:e2e` or add an end-to-end test, since you asked for the other three checks.

None of the project's Project Builder schematics fit this change, so I wrote it by hand.
