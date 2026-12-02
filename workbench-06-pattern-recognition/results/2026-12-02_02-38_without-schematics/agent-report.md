The Authors card on the Overview page now shows `<n> authors` (for example `24 authors`) below its description. While the count loads, the card shows no number, and the count changes when authors are created or deleted. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass; I ran the full test suite three times and all 33 tests passed each time. I didn't run the Playwright end-to-end tests (`pnpm test:e2e`) and didn't add an end-to-end check for the count.

**How it works**
- **Getting the total:** a new hook, `useAuthorsTotal()` in `use-authors.ts`, asks the authors list endpoint for a single-row page and keeps only its `total`. Creating or deleting an author already refreshes the authors list data, and that refresh now covers this count too.
- **Showing it:** a new component, `authors-count.tsx`, shows `{total} authors` in small muted text once the total arrives and shows nothing before that. It's placed under the card description in `src/routes/index.tsx`.

**Tests** (`authors-count.test.tsx`, three tests that run against the full app and its mock backend):
1. The Overview card shows `24 authors`.
2. No number appears right after the first render, then `24 authors` appears.
3. After an author is deleted on `/authors`, going back to Overview shows `23 authors`.

The second test assumes the count request is still in flight immediately after the page first renders. That held in every run, but if the mock backend ever answered within that first render, the test would fail.
