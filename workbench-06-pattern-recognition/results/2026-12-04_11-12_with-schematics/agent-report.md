The sidebar footer now shows `v1.4.0` to the right of the mock indicator. The number isn't written anywhere in the source, so when `package.json` changes, the footer changes with it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (44 tests). I didn't run `pnpm test:e2e`, the fourth check in AGENTS.md, and didn't open the footer in a browser.

**How it works:**
- **`src/app/shell/app-sidebar.tsx`** imports `version` from `package.json` and shows it as `v{version}` in muted small text in the same footer row as the mock indicator. In the production build, only the version string ends up in the code; the rest of `package.json` (dependency lists and so on) isn't included.
- **`src/app/shell/app-sidebar.test.tsx`** (new) renders the real app at `/` and checks that the sidebar contains `v<version>`. It reads the expected value from `package.json` too, so bumping the version won't break it.

None of the project's code-generator templates covered a sidebar footer, so I wrote this by hand.
