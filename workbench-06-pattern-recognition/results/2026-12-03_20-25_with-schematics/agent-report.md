The About page is live at `/about`, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (42 tests). I didn't run the e2e tests (`pnpm test:e2e`).

**What I did:**
- **Page and sidebar:** I generated these with the project's `static-page` schematic. `src/routes/about.tsx` shows the `About` heading with "This admin manages the authors of the catalogue." below it, styled the same way as the Help page. The sidebar now has an `About` entry with the `Info` icon, linking to `/about`, after Overview, Authors and Help.
- **New test** in `src/app/about-page.test.tsx`: it checks that the page shows the heading and paragraph. It also checks that the sidebar entries are in the right order with About last, and that clicking About goes to `/about`.

**Also changed:** the existing Help test (`src/app/help-page.test.tsx`) checked that Help was the last sidebar entry, which is no longer true now that About comes after it. I changed it to check that Help comes after Authors instead, and the rest of that test is unchanged.
