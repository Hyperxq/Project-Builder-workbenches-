The About page is live at `/about`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (37 tests).

- **Page and sidebar:** I generated these with the project's `static-page` schematic. It created `src/routes/about.tsx`, which shows the `About` heading with "This admin manages the authors of the catalogue." below it. It also added `{ to: '/about', label: 'About', icon: Info }` after the Help entry in `src/app/shell/app-sidebar.tsx`.
- **Test:** `src/app/about-page.test.tsx` checks that the heading and paragraph appear in that order. It also checks that About is the last sidebar link, points to `/about`, and opens the page when clicked.
- **Help test changed:** `src/app/help-page.test.tsx` expected Help to be the last sidebar link, which is no longer true, so it would have failed. It now checks that Help comes right after Authors.

I didn't run `pnpm test:e2e` or add a Playwright spec. AGENTS.md lists the e2e suite as a fourth gate, but you asked only for the other three.
