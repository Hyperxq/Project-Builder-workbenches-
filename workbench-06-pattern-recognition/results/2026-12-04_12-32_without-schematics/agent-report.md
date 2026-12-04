The sidebar footer now shows `v1.4.0` next to the mock indicator. The number isn't in the source: it's read from `package.json` when the app is built or the tests start, so changing the version there changes the footer. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (57 tests). I didn't run the end-to-end tests (`pnpm test:e2e`), which AGENTS.md also lists as a required check.

**How it works**
- **`vite.config.ts`**: reads `package.json` and passes its `version` into the app as a build-time constant, `__APP_VERSION__`. The test runner uses the same config, so tests get the same value.
- **`src/vite-env.d.ts`**: declares that constant so TypeScript knows about it.
- **`src/app/shell/app-version.tsx`** (new): a small `AppVersion` component that renders `v<version>` as muted, extra-small text.
- **`src/app/shell/app-sidebar.tsx`**: the footer is now a row, with the mock indicator taking the free space and the version on the right. The version still shows in builds without mocks, where the mock indicator doesn't appear.

**Test** (`src/app/shell/app-version.test.tsx`): renders the real app and checks that the sidebar shows `v` followed by the version in `package.json`, so a version bump doesn't break it. A second test checks the `v<major>.<minor>.<patch>` format.

Only the version number ends up in the built app, not the rest of `package.json`; I checked the build output to confirm.
