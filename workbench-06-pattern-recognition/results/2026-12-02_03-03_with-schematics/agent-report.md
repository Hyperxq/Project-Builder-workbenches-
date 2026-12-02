The sidebar footer now shows `v1.4.0` next to the mock indicator. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (51 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**What changed**
- `src/app/shell/app-sidebar.tsx` imports `version` from `package.json` and shows it as `v{version}`, so the number isn't copied into the source. The footer area is now a `<footer>`, with the mock indicator on the left and the version on the right in small grey text. The version still shows in builds without mocks, where the indicator is hidden.
- I checked the production build: it only contains the version string, not the rest of `package.json` (dependencies and so on).

**The test** (`src/app/shell/app-sidebar.test.tsx`) renders the real app, reads the expected version from `package.json` and checks that `v<version>` appears in the sidebar footer. A version bump won't break it.

The test doesn't check that the version sits next to the mock indicator, because the indicator never appears in unit tests (mock mode isn't turned on there). That part could go in the e2e tests, which run with mock mode on.

I didn't use a Project Builder schematic: the only match adds a static page, which doesn't fit this change.
