I've added the About page at `/about` and its sidebar entry. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 36 tests. I didn't run the e2e tests (`pnpm test:e2e`), and I didn't open the page in the browser.

I used the repo's `static-page` generator, which exists for exactly this kind of page. It produced:
- **`src/routes/about.tsx`**: the page, with an `h1` reading "About" and the paragraph "This admin manages the authors of the catalogue." Its layout matches the existing Help page.
- **`src/app/shell/app-sidebar.tsx`**: an `About` entry linking to `/about` with the `Info` icon from `lucide-react`, placed after Help.

The test is in `src/app/about/about-page.test.tsx` and follows the Help page's test. It checks that the heading and paragraph show at `/about`, and that clicking the sidebar's About link (`href="/about"`) opens the page.

`src/routeTree.gen.ts` is git-ignored, so it won't be in the commit. The build recreates it, and it already includes the new route.
