The Authors card on the Overview page now shows the total below its description, for example `24 authors`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, and the new test file's 4 tests are included in that run. I didn't run `pnpm test:e2e`, which AGENTS.md lists as a fourth check.

**The change** (`src/routes/index.tsx`): the card asks the authors list endpoint for one row per page and reads only the `total` it returns. The request goes through the existing `useAuthorsList` hook, so creating or deleting an author already triggers a refresh of the count. Until the response arrives, the card shows no number.

**The tests** (`src/app/overview-page.test.tsx`), which load the whole app against the mock API:
- With the starting data, the card shows `24 authors`.
- While the count loads, no number appears. The test holds the mock response back until it has checked this, then shows `7 authors` once released.
- After an author is created through the API, the card shows `25 authors`.
- After deleting an author on the Authors page and going back to Overview, it shows `23 authors`.

The test run also prints jsdom "scrollTo() not implemented" warnings. They're only noise; no test fails.

I didn't use a Project Builder schematic. The only one that matched, `default:overview-card`, adds a new entity card, but the Authors card already exists and the schematic doesn't show counts.
