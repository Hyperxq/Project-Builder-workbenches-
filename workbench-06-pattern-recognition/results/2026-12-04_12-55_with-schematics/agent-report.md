The sidebar footer now shows `v1.4.0` beside the mock indicator, and it reads the number from `package.json` at build time. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (51 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**How it works**
- `src/app/shell/app-sidebar.tsx` imports `version` directly from `package.json` and prints it as `v{version}` at the right of the footer. The mock indicator fills the remaining space.
- To allow importing a JSON file, I turned on `resolveJsonModule` in `tsconfig.app.json`.
- I checked the production build: it contains the string `1.4.0` but none of the rest of `package.json`, such as the dependency lists.
- The version shows even in builds without mocks, where the mock indicator doesn't appear.

**Test** (`src/app/shell/app-version.test.tsx`), run against the real app:
1. The sidebar shows exactly `v<version>`, with the expected value read from `package.json` rather than written into the test. If `package.json` changes, the test still passes.
2. The version label sits after the main navigation, not among the nav links.

The test doesn't check that the version is next to the mock indicator, because the indicator never appears in unit tests (mocking isn't started there). I replaced that check with the footer-position one in test 2.

None of the existing schematics covers this kind of change, so I wrote it by hand.
