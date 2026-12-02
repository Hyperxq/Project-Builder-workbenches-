The sidebar footer now shows `v1.4.0` next to the mock indicator. The number is read from `package.json` and isn't written anywhere in the source, so the footer will follow when the version changes. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (47 tests). I didn't run the e2e suite (`pnpm test:e2e`), which `AGENTS.md` lists as a fourth gate.

**Change** (`src/app/shell/app-sidebar.tsx`):
- The component imports just the version from `package.json`. I checked the production build: only the version number ends up in the bundle, not the rest of the file.
- The footer is now one row: the mock indicator on the left and `v<version>` on the right, in the small grey caption style from `DESIGN.md`. In builds without mock mode the indicator doesn't appear and the version stays on the right.

**Test** (`src/app/shell/app-sidebar.test.tsx`): it renders the app and checks that `v<version>` appears in the sidebar's footer row, not in the navigation. The expected value comes from `package.json` too, so the test won't need editing when the version changes.

- **Indicator not checked directly:** the mock indicator never renders in unit tests because mock mode isn't switched on there. So the test confirms the version is in the indicator's footer row, but it can't check the indicator itself is beside it.

None of the existing schematics covered this, so I made the change by hand.
