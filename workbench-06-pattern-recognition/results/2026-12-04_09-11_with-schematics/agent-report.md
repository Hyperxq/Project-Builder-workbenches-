The sidebar footer now shows `v1.4.0` under the mock indicator. The number isn't written anywhere in the source: Vite reads `package.json` each time it builds or runs tests and puts the version in. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (47 tests). I didn't run `pnpm test:e2e`, the fourth gate listed in AGENTS.md.

**Changes:**
- `vite.config.ts` reads `version` from `package.json` and exposes it to the app as a constant, `__APP_VERSION__`.
- `src/vite-env.d.ts` declares that constant so TypeScript knows its type.
- `src/app/shell/app-sidebar.tsx` shows `v{__APP_VERSION__}` in muted small text in the footer.
- **New test** in `src/app/shell/app-version.test.tsx`: it renders the real app and checks that `v<version>` appears in the sidebar footer and not in the main navigation. It reads the expected number from `package.json` too, so bumping the version won't break it.

**Checking that it follows `package.json`:** I temporarily set the version to `9.9.9`. The test still passed, so the footer showed `v9.9.9`, and nothing under `src/` contained the new number. I then put `package.json` back to `1.4.0`, and it has no changes.

I didn't use the project's `sidebar-footer-text` generator. A dry run showed it would write the fixed text `"v1.4.0"` into the sidebar, which is the copying you asked to avoid.
