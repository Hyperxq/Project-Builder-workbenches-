The About page is live at `/about`, with an `h1` reading "About" and the paragraph "This admin manages the authors of the catalogue." under it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (44 tests, including the 2 new ones). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

- **Page and sidebar:** I used the project's existing `static-page` generator, which builds pages the same way the Help page was built. It created `src/routes/about.tsx` and added an `About` entry with the `Info` icon to the end of the sidebar list in `src/app/shell/app-sidebar.tsx`.
- **Test:** `src/app/pages/about-page.test.tsx` follows the Help page's test. It checks the heading and paragraph, and that the sidebar entries are in the order Overview, Authors, Help, About. It also clicks the About link and confirms it opens `/about`.

The generator's documentation names its paragraph input `body`, but its listing in `project-builder.json` doesn't say so. My first attempt used a different name and got a generic error. Adding the input names to that listing would prevent this.
