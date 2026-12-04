The sidebar footer now shows the version from `package.json` (today `v1.4.0`) to the right of the mock indicator. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, including the new test. I didn't run `pnpm test:e2e`, which AGENTS.md lists as a fourth gate.

**How it works:**
- **`vite.config.ts`** reads `version` from `package.json` when the app is built or the dev server starts, and passes it into the code as `__APP_VERSION__`. The number isn't written anywhere in the source. I checked the built bundle: it contains only the string `1.4.0`, not the rest of `package.json`.
- **`src/vite-env.d.ts`** declares `__APP_VERSION__` as a string so TypeScript knows about it.
- **`src/app/shell/app-sidebar.tsx`**: the footer is now a row with the mock indicator on the left and `v{__APP_VERSION__}` on the right, in small grey text using the existing theme colours.

**Test:** `src/app/shell/app-sidebar.test.tsx` renders the real app at `/` and checks that the footer shows `v` plus whatever `package.json` currently says. It doesn't hard-code `1.4.0`, so it keeps passing when you bump the version. It also checks that the text looks like `v<major>.<minor>.<patch>`.

When you change the version, restart the dev server or rebuild before the footer shows the new number.

No Project Builder schematic covered a footer change, so I wrote this by hand.
