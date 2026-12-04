I added the About page at `/about` with its sidebar entry and a test. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (45 tests). I didn't run the e2e tests (`pnpm test:e2e`) and didn't add a browser test for the page.

**How it was built:** I used the project's existing `static-page` generator with `slug=about`, `title=About`, `icon=Info` and the paragraph you gave. It did two things:
- **New page** (`src/routes/about.tsx`): the `About` heading with "This admin manages the authors of the catalogue." below it, styled like the Help page.
- **Sidebar** (`src/app/shell/app-sidebar.tsx`): an `About` entry with the `Info` icon, added after Overview, Authors and Help.

**Tests:**
- **New test** (`src/app/about-page.test.tsx`): checks the heading and paragraph show up. It also checks the sidebar order is Overview, Authors, Help, About, and that clicking About opens `/about`.
- **Changed Help test** (`src/app/help-page.test.tsx`): it required Help to be the last sidebar entry, which isn't true any more. It now finds the Help link by its address instead.
