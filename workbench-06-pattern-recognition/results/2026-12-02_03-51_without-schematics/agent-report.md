I added the Help page at `/help` and a `Help` entry at the end of the sidebar. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 26 tests in total. I didn't run the end-to-end tests (`pnpm test:e2e`).

**What changed:**
- **`src/features/help/presentation/help-page.tsx`**: the page itself, with the `Help` heading and your paragraph below it. It uses the same layout as the Overview page.
- **`src/routes/help.tsx`**: a short route file that serves the page at `/help`.
- **`src/app/shell/app-sidebar.tsx`**: one new line adding `Help` with the `CircleHelp` icon, after Overview and Authors.
- **`src/features/help/presentation/help-page.test.tsx`**: two tests that run against the real app:
  - `/help` shows the `Help` heading and the support paragraph.
  - The last sidebar link is `Help` and points to `/help`, and clicking it opens the Help page.

The page doesn't fetch any data, so there's no mock backend or data-fetching code. The project's guidelines also call for an end-to-end test and an Overview card for new modules. I didn't add either because you didn't ask for them, but I can.
