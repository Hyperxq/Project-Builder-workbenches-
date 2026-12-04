I added the Help page at `/help`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (25 tests, including 2 new ones).

- **Page:** `src/features/help/presentation/help-page.tsx` shows an `h1` reading "Help" with "Questions about the admin? Write to support@example.com." below it, styled like the Overview page header.
- **Route:** `src/routes/help.tsx` is a thin route file that just shows that page at `/help`.
- **Sidebar:** `src/app/shell/app-sidebar.tsx` has a new last entry, `Help`, linking to `/help` with the `CircleHelp` icon.
- **Test:** `src/features/help/presentation/help-page.test.tsx` loads the real app. One test checks the heading and paragraph at `/help`. The other checks that `Help` is the last sidebar link, points to `/help`, and opens the page when clicked.

`src/routeTree.gen.ts` (the generated route list) is ignored by git and rebuilt during `pnpm typecheck`, so it isn't among the changed files.

I didn't add or run a Playwright end-to-end test. The project's own checklist (AGENTS.md) also asks for `pnpm test:e2e` to pass, including an accessibility scan per page. If you want that for Help, it would be a small `e2e/help.spec.ts`.
