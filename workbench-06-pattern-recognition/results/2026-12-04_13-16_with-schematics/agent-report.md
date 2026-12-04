I added the About page at `/about`. It shows an `h1` reading "About" with "This admin manages the authors of the catalogue." below it, and the sidebar has a new About entry with the `Info` icon after the existing ones. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (42 tests), and `builder validate` reports nothing. I didn't run the end-to-end tests (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

**How:** I generated the page with the project's `static-page` schematic, which follows the same pattern as the existing Help page. The new files are `src/routes/about.tsx` and one new line in `NAV` in `src/app/shell/app-sidebar.tsx`.

**Test:** `src/app/about-page.test.tsx` checks two things:
- The page shows the heading and paragraph.
- The sidebar links are in the order Overview, Authors, Help, About, and clicking About goes to `/about`.

**One change you didn't ask for:** the existing Help test assumed Help was the last sidebar link, so adding About would have broken it. In `src/app/help-page.test.tsx` I changed it to find the Help link by name instead.
