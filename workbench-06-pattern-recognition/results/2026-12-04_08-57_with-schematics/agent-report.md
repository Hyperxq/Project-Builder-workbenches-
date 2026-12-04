The About page is live at `/about`. It has an `About` heading with "This admin manages the authors of the catalogue." below it, and the sidebar's last entry is now `About` with the `Info` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (42 tests).

- **Page and sidebar:** I used the project's existing schematic for static pages. It created `src/routes/about.tsx` and added one line to the sidebar list in `src/app/shell/app-sidebar.tsx`, the same way the Help page was built.
- **New test:** `src/features/about/presentation/about-page.test.tsx` checks that the page shows its heading and paragraph. It also checks that About is the last sidebar link, points to `/about`, and opens the page when clicked.
- **Help test changed:** the existing Help test expected Help to be the last sidebar link, which stopped being true once About was added. It now finds the Help link by its name, and everything else it checks is unchanged.

I didn't run the browser tests (`pnpm test:e2e`), since you didn't ask for them and the new page has no browser test yet.
