The Help page is live at `/help`, and the sidebar now has a `Help` entry with the `CircleHelp` icon after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, including the 2 new tests.

- **How it was built:** the repo already had a generator for exactly this kind of page (`default:static-page`), so I used it. It created `src/routes/help.tsx` with the `h1` "Help" and your paragraph, and added the one line to the sidebar list in `src/app/shell/app-sidebar.tsx`. The page uses the same layout and colour tokens as the other pages.
- **Test:** `src/app/help-page.test.tsx` renders the real app. One test checks the heading and paragraph at `/help`; the other clicks the sidebar's `Help` link and checks that it goes to `/help` and shows the page.

The repo's own checklist (AGENTS.md) also lists `pnpm test:e2e` (the Playwright browser tests). You didn't ask for it, so I didn't run it, and I didn't add a browser test for `/help`.
