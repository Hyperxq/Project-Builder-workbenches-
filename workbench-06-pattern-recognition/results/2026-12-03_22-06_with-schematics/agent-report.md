I added the Help page at `/help` with its sidebar entry and a test. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass; the two new tests are among the 24 passing.

- **Page and sidebar:** I generated both with the repo's `static-page` schematic.
  - `src/routes/help.tsx` shows the `Help` heading and the paragraph "Questions about the admin? Write to support@example.com."
  - `src/app/shell/app-sidebar.tsx` has a new last entry, `Help`, linking to `/help` with the `CircleHelp` icon from `lucide-react`.
- **Test:** `src/app/help/help-page.test.tsx` loads the real app. One test opens `/help` and checks the heading and paragraph. The other starts on the Overview, checks that `Help` is the last sidebar link and points to `/help`, then clicks it and lands on the page.

I put the test under `src/app/` because Help isn't a data feature with its own `src/features/` folder. I didn't put it under `src/routes/`, where the router would treat it as a route.

I didn't add a Playwright end-to-end check or run `pnpm test:e2e`. AGENTS.md lists that as a fourth check, but you only asked for the other three. If you want one, the repo's `e2e-spec` schematic generates it.
