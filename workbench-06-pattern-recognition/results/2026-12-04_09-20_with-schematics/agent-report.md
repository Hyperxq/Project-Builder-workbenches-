The About page is live at `/about`. It shows an `About` heading with "This admin manages the authors of the catalogue." below it, and the sidebar now has an `About` entry with the `Info` icon after Help. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests).

- **Generated:** I used the project's `static-page` generator, since it builds exactly this kind of page. It created `src/routes/about.tsx` and added the `About` line to the sidebar in `src/app/shell/app-sidebar.tsx`. I checked both against the request and they're correct.
- **New test:** `src/app/about-page.test.tsx` has two tests. One checks that the heading and paragraph appear on `/about`. The other checks that the sidebar entries are in the order Overview, Authors, Help, About, and that clicking About goes to `/about`.
- **Updated test:** the Help page test checked the exact list of sidebar entries, so it would have failed once About was added. I added `About` to the end of that list in `src/app/help-page.test.tsx`.

I didn't add a Playwright end-to-end test or run `pnpm test:e2e`, because you didn't ask for it. AGENTS.md lists it as a fourth check, though, so it hasn't been confirmed for this change.
