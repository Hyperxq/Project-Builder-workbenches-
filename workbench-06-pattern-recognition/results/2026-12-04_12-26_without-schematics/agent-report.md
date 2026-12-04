The Help page is live at `/help`, and the sidebar now ends with a `Help` entry that uses the `CircleHelp` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests in 4 files). I didn't run `pnpm test:e2e` or add a Playwright spec for the page; AGENTS.md lists e2e as a fourth gate, but you asked for three.

**What changed:**
- **`src/routes/help.tsx`**: a short route file that connects `/help` to the page component.
- **`src/features/help/presentation/help-page.tsx`**: the page itself, with the `Help` heading and "Questions about the admin? Write to support@example.com." below it. It uses the same header layout and colours as the Overview and Authors pages.
- **`src/app/shell/app-sidebar.tsx`**: one new line adding `Help` after `Authors`.

**The test** is in `src/features/help/presentation/help-page.test.tsx` and renders the real app. It checks that:
- the heading and the paragraph appear at `/help`;
- `Help` is the last link in the sidebar, points to `/help`, and clicking it opens the page.

The router's route list file is rebuilt automatically during the build and isn't tracked in git, so it doesn't appear among the changes.
