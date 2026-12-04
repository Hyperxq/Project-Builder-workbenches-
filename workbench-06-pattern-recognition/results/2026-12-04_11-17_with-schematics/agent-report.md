The Help page is now at `/help`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 25 tests across 4 files, two of them new. I didn't run `pnpm test:e2e`, which AGENTS.md counts as a fourth gate.

**How I built it:** the repo already had a generator (`default:static-page`) for exactly this kind of page, so I used it with slug `help`, title `Help`, icon `CircleHelp` and your paragraph. I previewed its changes first and they matched the request. It made two changes:
- `src/routes/help.tsx` (new): the page, with an `h1` reading "Help" and the paragraph "Questions about the admin? Write to support@example.com." below it.
- `src/app/shell/app-sidebar.tsx`: a `Help` entry linking to `/help` with the `CircleHelp` icon, after Overview and Authors.

**The test** is in `src/app/help-page.test.tsx` and runs against the real app. It checks two things:
1. Opening `/help` shows the heading and the paragraph.
2. Help is the last sidebar entry, and clicking it opens the page at `/help`.

I put the test in `src/app/` rather than next to the page because the router builds its routes from the files in `src/routes/`, and a test file there could be picked up as a route.
