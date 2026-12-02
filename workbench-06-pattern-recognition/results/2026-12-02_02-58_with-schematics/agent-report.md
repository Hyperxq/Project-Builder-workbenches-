The Help page is at `/help`, and the sidebar now has a **Help** entry with the `CircleHelp` icon, after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (26 tests, 2 of them new).

**How it was built:** the repo has a reviewed schematic for exactly this, `default:static-page`. I previewed it with `slug=help`, `title=Help`, `icon=CircleHelp` and your paragraph, checked the output, then ran it. It made two changes:
- **`src/routes/help.tsx`** (new): the route, with the `h1` "Help" and the paragraph "Questions about the admin? Write to support@example.com."
- **`src/app/shell/app-sidebar.tsx`**: added the `CircleHelp` import and one line `{ to: '/help', label: 'Help', icon: CircleHelp }` at the end of the sidebar list.

Afterwards, `builder validate` found no differences between the files and what the schematic produces.

**Test:** `src/test/help-page.test.tsx` renders the real app and checks two things:
1. Opening `/help` shows the "Help" heading and the paragraph.
2. The sidebar's Help link points to `/help`, and clicking it opens the page.

I put the test in `src/test/` because Help has no feature folder. Placing it under `src/routes/` risked the router treating it as a route. If you'd rather it live somewhere else, it's an easy move.

`src/routeTree.gen.ts` is generated and not tracked by git. I rebuilt it with a Vite build so the typecheck would see the new route.

I didn't run `pnpm test:e2e`, and I didn't add an e2e spec or an accessibility scan for this page. AGENTS.md lists both as part of its definition of done, but you asked for the other three checks.
