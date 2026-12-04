The Help page is live at `/help`, and the sidebar has a `Help` entry with the `CircleHelp` icon after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (25 tests). I didn't run the Playwright tests (`pnpm test:e2e`), which you didn't ask for.

- **Page and sidebar:** I used the repo's existing `static-page` generator rather than writing them by hand. It created `src/routes/help.tsx`, with the `Help` heading and your paragraph, and added the one-line sidebar entry in `src/app/shell/app-sidebar.tsx`. `src/routeTree.gen.ts` was also updated automatically during the typecheck build.
- **Test:** the generator doesn't produce tests, so I wrote `src/app/help/help-page.test.tsx`. It loads the full app and checks two things:
  - at `/help`, the heading and paragraph appear;
  - the sidebar's links are, in order, Overview, Authors, Help; Help points to `/help`; and clicking it opens the page.

The test isn't in `src/routes/` because the router would treat any file there as a route.

The generator search said `static-page` also covered "add a page test". That came from matching the wording only: the generator doesn't claim to write tests and didn't create one.
