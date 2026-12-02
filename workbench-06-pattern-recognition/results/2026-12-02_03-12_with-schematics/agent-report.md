The About page is live at `/about`. It shows an `About` heading with the paragraph "This admin manages the authors of the catalogue." below it, and the sidebar has an `About` entry with the `Info` icon after Overview, Authors and Help. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (42 tests). I didn't run the e2e tests (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

- **Page and sidebar entry:** I created both with the project's existing `static-page` schematic. It added `src/routes/about.tsx`, built the same way as the Help page, plus one line in `src/app/shell/app-sidebar.tsx`.
- **New test:** `src/app/about-page.test.tsx` checks that the heading and paragraph render at `/about`. It also checks that the sidebar links are in the order Overview, Authors, Help, About, and that clicking About goes to `/about`.
- **Help test change:** the Help test checks the full list of sidebar links, so I added `About` to the list it expects in `src/app/help-page.test.tsx`.
