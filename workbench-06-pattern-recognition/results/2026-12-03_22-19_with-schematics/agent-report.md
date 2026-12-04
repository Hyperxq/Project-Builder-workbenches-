The Help page is at `/help`, and the sidebar now has a `Help` entry after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (25 tests in 5 files).

**What changed:**
- **`src/routes/help.tsx`** (new): the page, with an `h1` reading "Help" and the paragraph "Questions about the admin? Write to support@example.com." It uses the same layout and colour classes as the other pages.
- **`src/app/shell/app-sidebar.tsx`**: one new sidebar entry, `{ to: '/help', label: 'Help', icon: CircleHelp }`, plus the `CircleHelp` import from `lucide-react`.

I generated both of these with the project's existing `static-page` generator (`builder execute default:static-page`), which builds exactly this kind of page and sidebar entry.

**Test:** `src/app/help-page.test.tsx` renders the real app and checks two things:
1. Opening `/help` shows the `Help` heading and the support paragraph.
2. The sidebar links are, in order, Overview, Authors, Help, and clicking Help goes to `/help` and shows the page.

The test sits in `src/app/` rather than `src/routes/`, because the router would treat any file in `src/routes/` as a page. The route list (`src/routeTree.gen.ts`) is git-ignored and is rebuilt automatically when typecheck runs, so it's not in the changes.

I didn't add a Playwright end-to-end test or run `pnpm test:e2e`. AGENTS.md lists that as a fourth check, but you only asked for the other three. If you want it, the `e2e-spec` generator can add a basic end-to-end test that opens `/help` and checks its heading.
