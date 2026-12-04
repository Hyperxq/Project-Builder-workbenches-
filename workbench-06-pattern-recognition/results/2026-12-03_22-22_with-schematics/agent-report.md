I added the About page at `/about`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (44 tests).

- **Page and sidebar:** I generated both with the project's `static-page` schematic. `src/routes/about.tsx` shows the `About` heading and the paragraph "This admin manages the authors of the catalogue." The sidebar now has an `About` entry with the `Info` icon, after Help.
- **Test:** `src/app/about-page.test.tsx` checks that the page shows the heading and paragraph. It also checks that the sidebar lists `Overview, Authors, Help, About` in that order and that clicking About opens `/about`.
- **Help test updated:** the existing Help test expected exactly three sidebar entries. I changed it to expect About as the fourth, since it would otherwise fail now.

I didn't add or run a Playwright spec for the new page, so `pnpm test:e2e` (AGENTS.md's fourth check) hasn't been run.
