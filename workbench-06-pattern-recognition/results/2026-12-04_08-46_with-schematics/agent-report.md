The About page is at `/about`. It has an `About` heading with "This admin manages the authors of the catalogue." below it. The sidebar has a new `About` entry with the `Info` icon, placed after Help. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (41 tests). I didn't run the end-to-end tests (`pnpm test:e2e`), which the project's own checklist also lists.

- **Page and sidebar entry:** generated with the project's existing `static-page` generator rather than written by hand. It created `src/routes/about.tsx` and added the one-line sidebar entry in `src/app/shell/app-sidebar.tsx`. Both match how the Help page was built.
- **Test:** the generator doesn't create tests, so I wrote `src/routes/-about.test.tsx` by hand, modelled on the Help page's test. It checks that the heading and paragraph show at `/about`, and that clicking the sidebar's About link goes to `/about` and shows the page.

The Help page also had its test written by hand, so this is the second time. If static pages keep being added, it may be worth having the `static-page` generator create the test as well.
