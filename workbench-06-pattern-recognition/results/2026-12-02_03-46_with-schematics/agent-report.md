The sidebar footer now shows `v1.4.0` next to the mock indicator. The number isn't written anywhere in the source: the component reads `version` from `package.json`, so the footer changes when `package.json` does. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (52 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**Changes:**
- **`src/app/shell/app-version.tsx`** (new): a small component that imports `version` from `package.json` and renders `v{version}` in muted, small text. Vite keeps only that one field from the JSON. I checked the build output: the version string is in the bundle and the dependency lists aren't.
- **`src/app/shell/app-sidebar.tsx`**: the footer is now a row with the mock indicator on the left and the version on the right. The version still shows in builds where the mock indicator is hidden.
- **`tsconfig.app.json`**: added `resolveJsonModule: true` so TypeScript accepts the JSON import.
- **`src/app/shell/app-version.test.tsx`** (new): renders the real app at `/` and checks that the sidebar contains `v<version>`.

The test gets the expected version from `package.json` too. That means a version bump doesn't break it, but it also can't catch a wrong value in `package.json` itself. I first tried reading the file from disk instead, but the app's TypeScript config has no Node types.

None of the project's existing code generators fit this change, so I wrote it by hand.
