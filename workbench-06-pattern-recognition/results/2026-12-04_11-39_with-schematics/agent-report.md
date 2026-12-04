The Help page is live at `/help`. It shows the `Help` heading with the support paragraph below it, and the sidebar now ends with a `Help` entry using the `CircleHelp` icon. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (26 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate, and I didn't add an e2e spec for the page.

**How it was built:** the project's `default:static-page` generator matched this request, so I ran it with slug `help`, title `Help`, icon `CircleHelp` and your paragraph. It created `src/routes/help.tsx` and added the sidebar line in `src/app/shell/app-sidebar.tsx`.

**The test:** the generator doesn't write tests, so I added `src/app/help/help-page.test.tsx` by hand. It loads the real app and checks two things:
- `/help` shows the `h1` and the exact paragraph.
- In the sidebar, `Help` is the last link, points to `/help`, and clicking it opens the page.

**A labelling issue to report:** when I searched the generators for "add a page test", the search listed `static-page` as covering it, but the generator only makes the page and the sidebar entry. The search seems to match on wording rather than on what a generator actually produces, so whoever maintains these generators may want to fix that.
