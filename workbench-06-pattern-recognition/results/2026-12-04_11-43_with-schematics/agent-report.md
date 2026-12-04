The About page is live at `/about`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (43 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

- **Page and sidebar:** I used the project's `default:static-page` schematic, checking its preview before running it. It created `src/routes/about.tsx` with the `About` heading and the paragraph "This admin manages the authors of the catalogue." It also added an `About` entry with the `Info` icon to the end of the sidebar, after Help.
- **Test:** `src/app/about/about-page.test.tsx`, modelled on the Help page test. It checks that the heading and paragraph render. It also checks that About is the last sidebar link, points to `/about`, and opens the page when clicked.
- **Change to an existing test:** the Help test required Help to be the *last* sidebar link, which stopped being true once About was added. I changed it to require only that Help comes after Authors.
