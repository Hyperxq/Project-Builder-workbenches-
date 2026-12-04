The sidebar footer now shows `v1.4.0` under the mock indicator. The number isn't written anywhere in the source: it's read from `package.json` when the app is built, so changing the version there updates the footer on the next build or dev-server restart. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (51 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**How it works**
- **`vite.config.ts`** reads `version` from `package.json` and provides it to the app as a constant. Because the tests run on the same config, they get the same value.
- **`src/vite-env.d.ts`** declares that constant's type.
- **`src/app/shell/app-sidebar.tsx`** displays `v<version>` in small muted text below the mock indicator, styled like other secondary text in the app.

I checked the production build and it contains `v1.4.0` in the footer.

**Test** (`src/app/shell/app-sidebar.test.tsx`): it renders the real app and checks that the footer shows `v` plus the version. It gets the expected number from `package.json` too, so it won't need editing when the version changes.

- The test can't check that the version sits next to the mock indicator, because the indicator doesn't render in tests. It checks that the version is in the footer block where the indicator lives.
- The project already has a generator for adding footer text, but I didn't use it. It can only insert fixed text, which would have put the number in the source.
