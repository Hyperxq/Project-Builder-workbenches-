I added the Help page at `/help` and its sidebar entry. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (24 tests). I didn't run `pnpm test:e2e`, which AGENTS.md lists as a fourth check, and I didn't add an e2e test for the page.

**How:** the project's `default:static-page` generator does exactly this job. I previewed its output first to check it, then ran it with slug `help`, title `Help`, icon `CircleHelp` and your paragraph text. It made two changes:
- **New page** (`src/routes/help.tsx`): an `h1` reading "Help" with the paragraph "Questions about the admin? Write to support@example.com." below it. It uses the same layout and colour classes as the other pages.
- **Sidebar** (`src/app/shell/app-sidebar.tsx`): a `Help` entry linking to `/help` with the `CircleHelp` icon from `lucide-react`, after Overview and Authors.

**Test** (`src/app/help/help-page.test.tsx`): it renders the real app and checks two things:
1. Opening `/help` shows the "Help" heading and the paragraph.
2. The sidebar's Help link points to `/help`, and clicking it opens the page.

The test file is in a new `src/app/help/` folder because the page has no feature folder under `src/features/`, which is where tests usually go here. Move it if you'd prefer a different place.
