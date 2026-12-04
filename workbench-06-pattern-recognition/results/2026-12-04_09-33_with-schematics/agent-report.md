The About page is live at `/about`, with an `About` sidebar entry using the `Info` icon as the last item, after Help. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (41 tests). I didn't run the e2e tests (`pnpm test:e2e`), and I didn't add an e2e spec for the page.

I generated the page with the project's `static-page` schematic, which did two things:
- **New page:** `src/routes/about.tsx` shows the `About` heading with "This admin manages the authors of the catalogue." below it, styled like the Help page.
- **Sidebar:** one new line in `src/app/shell/app-sidebar.tsx`.

**Test:** `src/app/about/about-page.test.tsx` follows the Help page's test. It checks that the heading and paragraph show at `/about`, and that the About link is the last sidebar entry, points to `/about`, shows the Info icon, and opens the page when clicked.

**One change to an existing test:** the Help test required Help to be the *last* sidebar entry, so it failed once About was added after it. I changed it to check only that the Help link is in the sidebar; the rest of it (link target and clicking through to the page) is unchanged.
