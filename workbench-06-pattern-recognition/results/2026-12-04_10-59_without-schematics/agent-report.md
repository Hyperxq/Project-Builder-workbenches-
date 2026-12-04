I added the About page at `/about`. It shows the `About` heading with "This admin manages the authors of the catalogue." below it, and the sidebar now ends with an About entry using the `Info` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (46 tests). I didn't run the e2e tests (`pnpm test:e2e`), which AGENTS.md lists as a fourth check, and I didn't add an e2e test for the page.

I modelled it on the existing Help page:
- `src/routes/about.tsx` is the route file. The route list (`routeTree.gen.ts`) is gitignored and rebuilt automatically when typecheck runs.
- `src/features/about/presentation/about-page.tsx` is the page itself.
- `src/app/shell/app-sidebar.tsx` gets one new line for the About entry, after Help.
- `src/features/about/presentation/about-page.test.tsx` checks that the page shows the heading and paragraph. It also checks that About is the last sidebar entry, links to `/about`, and opens the page when clicked.

**One change outside the request:** the Help page's test checked that Help was the *last* sidebar entry, which stopped being true once About came after it. I changed it to check that Help comes right after Authors instead, which is what it was really testing.
