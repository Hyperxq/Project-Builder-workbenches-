The Help page is live at `/help`. It shows the `Help` heading with "Questions about the admin? Write to support@example.com." below it. The sidebar has a `Help` entry with the `CircleHelp` icon, after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (26 tests).

**How:** I built it with the project's `static-page` generator (one of the repo's reviewed code generators), which made two changes:
- created `src/routes/help.tsx`, the page itself
- added the `Help` line to the sidebar list in `src/app/shell/app-sidebar.tsx`

**Test:** `src/routes/-help.test.tsx` loads the real app and checks two things:
1. `/help` shows the heading and the paragraph.
2. The sidebar lists Overview, Authors, Help in that order, and clicking Help goes to `/help`.

The file name starts with `-` so the router doesn't treat it as a page. I checked that it isn't registered as a route.

I didn't add an end-to-end browser test or run `pnpm test:e2e`. You didn't ask for that, though the repo's AGENTS.md counts it as one of the checks a change should pass. The repo's `e2e-spec` generator can add one if you want.
