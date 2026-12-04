I added the About page at `/about` and its sidebar entry, plus a test for both. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (39 tests), and `builder validate` found no problems. I didn't run the e2e suite (`pnpm test:e2e`) and didn't add an e2e spec, since you only asked for the first three checks.

I used the project's `static-page` generator for the page and sidebar, then checked what it produced:
- **`src/routes/about.tsx`**: the page shows an `h1` reading "About" with "This admin manages the authors of the catalogue." below it. It's built the same way as the Help page.
- **`src/app/shell/app-sidebar.tsx`**: a new last entry, "About", links to `/about` with the `Info` icon from `lucide-react`.
- **`src/app/about-page.test.tsx`** (new): one test checks that the heading and paragraph appear at `/about`. The other checks that the sidebar "About" link points to `/about` and opens the page when clicked.
