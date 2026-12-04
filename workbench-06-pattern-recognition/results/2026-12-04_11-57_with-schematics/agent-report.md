The sidebar footer now shows `v1.4.0` next to the mock indicator. The number comes from `package.json` when the app is built, so it isn't written anywhere in the source. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (50 tests). I didn't run the e2e gate (`pnpm test:e2e`).

**Changes**
- **`src/app/shell/app-version.tsx`** (new): a small component that imports only the `version` field from `package.json` and shows it as `v{version}` in muted small text.
- **`src/app/shell/app-sidebar.tsx`**: the footer is now a row, with the mock indicator taking the free space and the version to its right. In builds without mocking the indicator doesn't render, so only the version shows.
- **`tsconfig.app.json`**: turned on `resolveJsonModule` so TypeScript accepts the JSON import.

**Test**: `src/app/shell/app-version.test.tsx` renders the real app at `/` and checks that the sidebar shows `v<version>`, reading the expected value from `package.json` itself. It also checks the version looks like `x.y.z`, so an empty version can't pass as just `v`.

**Checks**
- I temporarily set the version to `9.9.9`. The test still passed, so the footer followed the change. Then I put it back to `1.4.0`.
- I searched the production bundle for two dev-dependency names from `package.json` and found neither, which suggests only the version is bundled.

I didn't use the `sidebar-footer-text` schematic because it inserts a fixed string, which would have copied the number into the source.
