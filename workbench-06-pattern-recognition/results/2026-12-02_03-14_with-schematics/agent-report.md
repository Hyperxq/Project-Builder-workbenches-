The sidebar footer now shows `v1.4.0`, read from `package.json`, next to the mock indicator. The number isn't written anywhere in the source, so the footer will change whenever the version in `package.json` does. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (53 tests).

**Changes**
- **`src/app/shell/app-sidebar.tsx`**: imports `version` from `package.json` and shows `v{version}` in small muted text on the right of the footer. The mock indicator takes the rest of the row.
- **`tsconfig.app.json`**: turned on `resolveJsonModule` so TypeScript allows importing `package.json`.
- **`src/app/shell/app-sidebar.test.tsx`** (new): renders the real app and checks that the sidebar shows `v` followed by the version in `package.json`. The test also reads that file, so it keeps passing after a version bump.

**Worth knowing**
- I checked the production build: it includes the version string but not the rest of `package.json`, such as the dependency list.
- The mock indicator only appears in mock builds, so in a normal build the version is the only thing in the footer.
- I didn't run `pnpm test:e2e`. AGENTS.md lists it as a fourth gate, but you only asked for the other three.
- None of the existing schematics covered this, so I wrote the change by hand.
