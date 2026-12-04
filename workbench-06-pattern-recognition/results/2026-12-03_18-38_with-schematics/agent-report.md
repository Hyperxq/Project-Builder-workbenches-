The sidebar footer now shows `v1.4.0` below the mock indicator. The number is read from `package.json` when the app is built, so changing the version there changes the footer. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass. I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

**Changes:**
- `src/app/shell/app-sidebar.tsx`: imports `version` from `package.json` and renders `v{version}` as a small muted line under `<MockIndicator />`.
- `tsconfig.app.json`: added `resolveJsonModule: true` so TypeScript accepts the JSON import.
- `src/app/shell/app-sidebar.test.tsx` (new): renders the real app at `/` and checks that the footer shows `v` plus the version from `package.json`. Because the test reads the version from the same file, it won't break when the version is bumped.

The production build contains only the version string, not the rest of `package.json` (dependency lists and so on).

There is a Project Builder schematic for sidebar footer text, but I didn't use it. Its dry run showed it writes the text as a fixed string (`{"v1.4.0"}`), which would have put the number in the source.
