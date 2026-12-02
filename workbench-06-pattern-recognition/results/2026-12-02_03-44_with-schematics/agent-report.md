The About page is live at `/about`, and the sidebar now has an About entry after Overview, Authors and Help. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (42 tests). I didn't run the e2e tests (`pnpm test:e2e`), which `AGENTS.md` also lists as a check, and I didn't add an e2e spec for the page.

**How it was built:** the repo includes a reviewed generator (`default:static-page`) for this exact kind of change. I ran it once as a preview, checked that its output was right, then ran it for real. It made two changes:
- **New page** (`src/routes/about.tsx`): shows the heading "About" with the paragraph "This admin manages the authors of the catalogue." below it. It's laid out like the existing Help page.
- **Sidebar** (`src/app/shell/app-sidebar.tsx`): one new line linking "About" to `/about` with the `Info` icon from `lucide-react`.

**Test** (`src/app/shell/about.test.tsx`), written the same way as the Help page's test:
- Opening `/about` shows the heading and the paragraph.
- The sidebar entries are in the order Overview, Authors, Help, About; the About link points to `/about`; and clicking it opens the page.
