The sidebar footer now shows `v1.4.0` next to the mock indicator. The number is read from `package.json` when the app is built, so it isn't copied anywhere in the source and changes when `package.json` does. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (47 tests). I didn't run `pnpm test:e2e`, the fourth check listed in AGENTS.md.

**The change** (`src/app/shell/app-sidebar.tsx`):
- It imports `version` from `package.json` by name. I checked the production build: it contains the version string but not the rest of the file (no dependency lists).
- The footer is now one row: the mock indicator on the left, the version in small muted text on the right.
- The version still shows in builds without mocks, where the mock indicator doesn't appear.

**The test** (`src/app/sidebar-version.test.tsx`) renders the real app and checks two things:
1. The sidebar shows `v` plus whatever `package.json` currently says, so it won't break when the version changes.
2. The version is in the same footer row as the mock indicator. Tests normally run with the indicator hidden, so this test turns it on for itself and switches it back afterwards.

I didn't use a Project Builder schematic. The nearest one, `sidebar-footer-text`, only adds a fixed line of text, which would have meant copying the number into the source.
