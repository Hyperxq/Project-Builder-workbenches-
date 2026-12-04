The About page is live at `/about`. It shows an `About` heading with "This admin manages the authors of the catalogue." below it, and the sidebar has an `About` entry with the `Info` icon after Help. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (37 tests). I didn't run the e2e tests (`pnpm test:e2e`), which AGENTS.md lists as a fourth check, and I didn't add an e2e spec for the page.

I built the page with the project's `static-page` generator, which created `src/routes/about.tsx` and added the sidebar line.

- **New test:** `src/app/about-page.test.tsx` checks that the heading and paragraph render. It also checks that the last sidebar entry is About, links to `/about`, and opens the page when clicked.
- **Changed test:** the existing Help page test assumed Help was the last sidebar entry, which stopped being true once About went after it. It now finds the Help link by its name, so it no longer depends on where Help sits in the sidebar.
