The sidebar footer now shows the app version (`v1.4.0` today) to the right of the mock indicator. The number isn't written anywhere in the source, so when `package.json` changes, the footer follows. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (44 tests, including the new one).

**How it works:**
- **`vite.config.ts`**: reads `version` from `package.json` and passes it to the app as `__APP_VERSION__` through Vite's `define`. I didn't import `package.json` into the app code because that would put the whole file, dependency list included, into the client bundle.
- **`src/vite-env.d.ts`**: adds the TypeScript declaration for `__APP_VERSION__`.
- **`src/app/shell/app-sidebar.tsx`**: the footer shows `v{__APP_VERSION__}` in small muted text.

**Test (`src/app/shell/app-sidebar.test.tsx`):** renders the real app at `/` and checks that the sidebar shows `v<version>`. The test reads the expected number from `package.json` itself, so it doesn't hardcode `1.4.0` either.

None of the existing Project Builder generators covered this, so I wrote the code by hand. I didn't run the end-to-end tests (`pnpm test:e2e`), since you didn't ask for them.
