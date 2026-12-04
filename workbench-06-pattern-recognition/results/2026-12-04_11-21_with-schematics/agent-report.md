I added the About page at `/about` and its sidebar entry, plus a test for both. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (38 tests). I didn't run the Playwright e2e tests (`pnpm test:e2e`), which AGENTS.md also lists as a required check.

**What I added**
- **`src/routes/about.tsx`**: the page, with an `h1` reading "About" and the paragraph "This admin manages the authors of the catalogue." below it. It's styled the same way as the Help page.
- **`src/app/shell/app-sidebar.tsx`**: an `About` entry linking to `/about` with the `Info` icon from `lucide-react`, placed after Overview, Authors and Help.

I generated both with the project's existing `static-page` code generator rather than writing them by hand.

**Tests**
- **New `src/app/about-page.test.tsx`**: checks that `/about` shows the heading and the paragraph. It also checks that the sidebar entries are, in order, Overview, Authors, Help, About, and that clicking About goes to `/about`.
- **Changed `src/app/help-page.test.tsx`**: this test checked that Help was the *last* sidebar entry, which stopped being true once About was added after it. It now only checks that Help is in the sidebar; the new About test covers the full order.
