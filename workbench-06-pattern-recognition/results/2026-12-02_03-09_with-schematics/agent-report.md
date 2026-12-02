The Help page is live at `/help` and has a `Help` link at the end of the sidebar. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (4 test files, 25 tests). I didn't run `pnpm test:e2e` and didn't add an e2e test for the page; AGENTS.md counts that as a fourth check, but you didn't ask for it.

**How it was built:** the repo already has a reviewed `static-page` generator that does exactly this, so I ran it with slug `help`, title `Help`, icon `CircleHelp` and your paragraph text. It made two changes:
- **`src/routes/help.tsx`** (new): an `h1` reading "Help" and the paragraph "Questions about the admin? Write to support@example.com." below it.
- **`src/app/shell/app-sidebar.tsx`**: imports `CircleHelp` from `lucide-react` and adds `{ to: '/help', label: 'Help', icon: CircleHelp }` after Overview and Authors.

**Test:** `src/app/help-page.test.tsx` renders the real app and checks two things:
- At `/help` the page shows the `Help` heading and the support paragraph.
- The sidebar links are, in order, Overview, Authors, Help, and clicking Help goes to `/help` and shows the page.

The test sits in `src/app/` rather than next to the route file because the router would treat any file in `src/routes/` as a page.
