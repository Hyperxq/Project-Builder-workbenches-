The sidebar footer now shows `v1.4.0`, and the number comes from `package.json` rather than being typed into the source. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (56 tests). I didn't run the e2e suite (`pnpm test:e2e`), and I didn't look at the footer in a browser.

**Changes:**
- **`src/app/shell/app-sidebar.tsx`**: imports `version` from `package.json` and shows `v{version}` on the right of the footer, beside the mock indicator. I switched the footer to a `<footer>` element, which gives it a landmark the test can find. The version stays in place in builds without mocks, where the indicator doesn't show.
- **`tsconfig.app.json`**: turned on `resolveJsonModule` so TypeScript accepts the JSON import. The production build only includes the version string, not the rest of `package.json`.
- **`src/app/shell/app-sidebar.test.tsx`** (new): renders the real app and checks that the footer contains `v` + the version from `package.json`. The test reads the number from the file too, so changing `package.json` won't break it.

The test doesn't check that the version sits next to the mock indicator, because the indicator doesn't appear in tests (mocking isn't started there). I had an assertion for it at first and took it out when it failed.

None of the Project Builder schematics fit this change, so I wrote it by hand.
