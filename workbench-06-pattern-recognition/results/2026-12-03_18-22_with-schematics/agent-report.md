The Help page is live at `/help` and has a `Help` entry in the sidebar. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (24 tests, including the 2 new ones).

- **Page and sidebar:** I generated both with the repo's `default:static-page` schematic, which is built for exactly this kind of page. It created `src/routes/help.tsx` with the `h1` "Help" and the paragraph "Questions about the admin? Write to support@example.com." In `src/app/shell/app-sidebar.tsx` it added `{ to: '/help', label: 'Help', icon: CircleHelp }` as the last entry, after Overview and Authors, and imported `CircleHelp` from `lucide-react`. I checked the generated code against your spec and it matches.
- **Test:** the schematic doesn't write tests, so I wrote `src/app/help-page.test.tsx` by hand. It renders the real app and checks two things:
  - The heading and paragraph appear at `/help`.
  - The sidebar lists Overview, Authors, Help in that order, and clicking Help goes to `/help`.

  I put the test in `src/app/` rather than next to the route, because a test file inside `src/routes/` would be picked up as a page.

The project's fourth check, `pnpm test:e2e` (the Playwright browser tests), was outside what you asked for and I didn't run it. There's no browser test for the Help page.
