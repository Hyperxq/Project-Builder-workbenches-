I added the About page at `/about`. It shows the `About` heading with "This admin manages the authors of the catalogue." below it, and the sidebar now ends with an `About` entry that uses the `Info` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (40 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

**How it was built:** I used the project's existing `static-page` generator. It created `src/routes/about.tsx` and added the sidebar line in `src/app/shell/app-sidebar.tsx`. Both match the Help page.

**Tests:** the new `src/app/about/about-page.test.tsx` checks that the page shows the heading and paragraph. It also checks that About is the last sidebar entry, links to `/about`, and opens the page when clicked.

**One change to an existing test:** the Help page test checked that Help was the *last* sidebar entry, which stopped being true once About was added after it. I changed it to find the Help link by its name, and it still checks the link and the navigation.
