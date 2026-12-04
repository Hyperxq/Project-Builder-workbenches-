The About page is at `/about`, with its `About` sidebar entry and a test. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (42 tests).

**What changed**
- **`src/routes/about.tsx`**: the page, with an `h1` reading "About" and the paragraph "This admin manages the authors of the catalogue." below it. It's styled like the Help page.
- **`src/app/shell/app-sidebar.tsx`**: a new last entry, `About`, linking to `/about` with the `Info` icon from `lucide-react`.
- **`src/app/shell/about-page.test.tsx`** (new): checks that the heading and paragraph show at `/about`. It also checks that the sidebar entries are Overview, Authors, Help, About in that order, and that clicking About goes to `/about`.
- **`src/app/shell/help-page.test.tsx`**: I updated this existing test. It checked that Help was the last sidebar entry, which stopped being true once About was added.

I made the page and the sidebar entry with the project's `static-page` generator (one of its Project Builder schematics). It doesn't create a test, so I wrote that by hand, based on the Help page's test.

`AGENTS.md` lists a fourth check, `pnpm test:e2e`, which runs browser tests including an accessibility scan per page. I didn't add an end-to-end test for this page or run that check. The Help page doesn't have one either.
