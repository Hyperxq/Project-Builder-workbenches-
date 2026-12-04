The Authors card on the Overview page now shows `<n> authors` below its description, for example `24 authors`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (30 tests, 4 of them new). I didn't run the Playwright end-to-end tests (`pnpm test:e2e`), which AGENTS.md lists as a fourth gate.

**How it works**
- A new component, `src/features/authors/presentation/authors-count.tsx`, asks the authors list endpoint for a single row and reads the `total` it returns.
- It goes through the existing list hook, so creating or deleting an author refreshes the count.
- Until the count arrives it renders nothing, so no number shows while it loads.
- `src/routes/index.tsx` places it under the card description.

**Tests** (`authors-count.test.tsx`, run against the real app with the mock API):
- The card shows `24 authors`, the number of authors in the seed data.
- No number shows before the count loads.
- After two deletes and one create through the API, the card shows `23 authors`.
- After deleting an author from the Authors list page in the app, the Overview card shows `23 authors`.

None of the project's code generators fit this change, so I wrote the code by hand.
