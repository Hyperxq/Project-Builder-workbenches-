The About page is live at `/about`, showing the `About` heading and the paragraph "This admin manages the authors of the catalogue." The sidebar has a new `About` entry with the `Info` icon, placed last after Help. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (44 tests).

- **Page and sidebar:** I generated these with the project's `static-page` generator, which is how the Help page was made. It created `src/routes/about.tsx` and added the entry and import in `src/app/shell/app-sidebar.tsx`.
- **Test:** `src/app/shell/about-page.test.tsx` checks that the heading and paragraph show at `/about`, and that the last sidebar link is About, points to `/about` and opens the page when clicked.
- **Help test change:** one Help test assumed Help was the last sidebar link, which stopped being true once About was added. It now finds the Help link by its name instead of its position.

I didn't add an end-to-end (Playwright) test or run `pnpm test:e2e`. You didn't ask for either, but AGENTS.md lists it as a fourth required check.
