The sidebar footer now shows `v1.4.0` under the mock indicator. The number isn't written anywhere in the source; it's read from `package.json`, so the footer will change whenever the version there does. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md lists as a fourth required check.

**What changed:**
- **`src/app/shell/app-sidebar.tsx`**: imports `version` from `package.json` and shows `v{version}` in muted small text below `<MockIndicator />`. The built app only picks up the version string, not the rest of `package.json`.
- **`tsconfig.app.json`**: added `"resolveJsonModule": true` so TypeScript accepts the JSON import.
- **`src/app/shell/app-sidebar.test.tsx`** (new): renders the real app at `/` and checks that the sidebar shows `v` followed by the version in `package.json`. The expected value is read from `package.json` instead of being hard-coded, so bumping the version won't break the test.

I didn't use the project's `sidebar-footer-text` schematic (a code generator for adding a line of text to the sidebar footer) because it can only insert a fixed piece of text, which would have put the number in the source.
