The sidebar footer now shows `v1.4.0` under the mock indicator, and the number comes from `package.json` rather than being typed into the code. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (56 tests). I didn't run the end-to-end suite (`pnpm test:e2e`).

- **Footer:** `src/app/shell/app-sidebar.tsx` imports `version` from `package.json` and shows it as `v<version>` in a small muted line right after `<MockIndicator />`.
- **Test:** `src/app/shell/app-version.test.tsx` loads the real app at `/`. It reads `package.json` as plain text, separately from the sidebar's import, and checks that the sidebar shows exactly `v<that version>` below the navigation. I also changed the version to `9.9.9` temporarily: the test still passed and the footer showed the new number. I then put `1.4.0` back.

**What the test doesn't check:** the mock indicator doesn't appear in tests, because mock mode isn't switched on there. So the test confirms the version is in the footer below the navigation, but can't confirm it sits next to the indicator.

The project's existing generator for footer text only takes a fixed piece of text, which would have meant copying the number into the source. So I added the line by hand.
