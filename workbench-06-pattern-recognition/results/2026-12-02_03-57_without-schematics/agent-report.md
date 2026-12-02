The sidebar footer now shows the app version (`v1.4.0` today) to the right of the mock indicator. It reads the number from `package.json`, so bumping the version there updates the footer without any code change. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (52 tests). I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists, and there's no new e2e test for the footer.

**Changes:**
- **`tsconfig.app.json`**: turned on `resolveJsonModule` so TypeScript allows importing `package.json`.
- **`src/app/shell/app-version.tsx`** (new): a small component that imports only `version` from `package.json` and shows it as `v<version>` in small muted text. I checked the production build, and it contains just the version string, not the rest of `package.json`.
- **`src/app/shell/app-sidebar.tsx`**: the footer is now a row with the mock indicator on the left and the version on the right. The version still shows in builds without mock mode, where the mock indicator doesn't appear.
- **`src/app/shell/app-version.test.tsx`** (new): renders the app and checks that the sidebar footer shows exactly `v` plus the version. The test reads the expected number from `package.json` too, so it keeps passing when the version changes.
