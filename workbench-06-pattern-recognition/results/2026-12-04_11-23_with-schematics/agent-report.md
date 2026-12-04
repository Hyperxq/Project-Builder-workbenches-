The sidebar footer now shows `v1.4.0` next to the mock indicator. The number isn't written anywhere in the source, so when `package.json` changes, the footer follows. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (46 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**How it works**
- **`vite.config.ts`**: reads `package.json` when the app is built or the dev server starts. It passes only the version into the app, so the rest of `package.json` (like the dependency list) stays out of the bundle. I checked the built output: it contains `1.4.0` and nothing else from that file.
- **`src/vite-env.d.ts`**: tells TypeScript about that version value.
- **`src/app/shell/app-sidebar.tsx`**: the footer is now a row with the mock indicator on the left and `v<version>` on the right, in small muted text. In builds without mocks, where the indicator is hidden, the version still shows on the right.

**Test**
- **`src/app/shell/app-sidebar.test.tsx`**: renders the real app and checks that the sidebar shows `v` followed by the version read from `package.json`. Because the test reads the same file, it won't break when the version is bumped.
- To let the test read `package.json`, I turned on JSON imports (`resolveJsonModule`) in `tsconfig.app.json`.

None of the project's existing code generators covered this kind of change, so I edited the files by hand.

One thing to know: in tests the mock indicator is turned off, so the test checks the version text but not that it sits next to the indicator.
