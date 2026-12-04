The About page is now at `/about`. It has an `h1` reading "About" and the paragraph "This admin manages the authors of the catalogue." below it. The sidebar has an About entry with the `Info` icon, after Help. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (45 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a required check.

**How I built it:** I generated the page and sidebar entry with the project's `default:static-page` schematic. I checked its planned output first, and the page file and the one-line sidebar change matched the request exactly.

**Tests:**
- **New test** (`src/features/about/presentation/about-page.test.tsx`): one case checks that `/about` shows the heading and paragraph. The other checks that About is the last sidebar link, points to `/about`, and opens the page when clicked.
- **Changed Help test:** the existing Help page test (`src/features/help/presentation/help-page.test.tsx`) checked that Help was the last sidebar entry, which is no longer true. It now finds the Help link by name, and still checks that it points to `/help` and opens the page.

I didn't add a Playwright end-to-end test for the page. There's a schematic for one (`default:e2e-spec`) if you want it.
