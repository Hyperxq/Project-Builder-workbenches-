The About page is live at `/about`. It shows an `About` heading with "This admin manages the authors of the catalogue." below it, and the sidebar has a new last entry, `About`, with the `Info` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (43 tests). I didn't run the end-to-end tests (`pnpm test:e2e`), and I didn't add an e2e spec for the page.

- **Page and sidebar:** I generated both with the project's existing `static-page` generator, which matches the existing Help page. The output is `src/routes/about.tsx` plus one new line in the sidebar list in `src/app/shell/app-sidebar.tsx`.
- **New test** (`src/app/about-page.test.tsx`): checks the heading and paragraph, that the sidebar links are Overview, Authors, Help, About in that order, and that clicking About goes to `/about`.
- **Changed Help test:** `src/app/help-page.test.tsx` required Help to be the last sidebar link, which About breaks. It now checks that Help comes after Authors and still links to `/help`.
