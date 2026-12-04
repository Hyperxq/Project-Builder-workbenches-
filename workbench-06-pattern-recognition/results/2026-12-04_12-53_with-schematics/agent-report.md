I added the About page at `/about` and its sidebar entry. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (42 tests); I didn't run the end-to-end tests.

- **Page and sidebar:** I generated both with the repo's `static-page` template. `src/routes/about.tsx` shows the `About` heading with "This admin manages the authors of the catalogue." below it. In `src/app/shell/app-sidebar.tsx`, the new `About` entry uses the `Info` icon from `lucide-react` and comes after Overview, Authors and Help.
- **Test:** `src/app/shell/about-page.test.tsx` checks that the heading and paragraph appear. It also checks that the sidebar link points to `/about`, is the last entry, and opens the page when clicked.
- **Help test changed:** the existing Help test required Help to be the last sidebar link, which stopped being true once About was added. It now checks that Help comes right after Authors instead.
