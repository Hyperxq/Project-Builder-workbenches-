The Authors card on the Overview page now shows the author count, for example `24 authors`, below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests). I didn't run `pnpm test:e2e`, which AGENTS.md lists as a fourth gate.

**What changed**
- **New `src/features/authors/presentation/authors-count.tsx`:** reads the total from the authors list endpoint using the existing `useAuthorsList` hook. It asks for a one-row page so the response stays small. Until the total arrives it renders nothing.
- **`src/routes/index.tsx`:** the card shows the count below its description, in muted small text.
- **Live updates:** creating or deleting an author already refreshes every authors list query, so the count updates without extra code.

**Test** (`authors-count.test.tsx`, run against the real app with the mock API):
- The card shows `24 authors` with the starting data.
- While the request is held open forever, the card shows its title but no number.
- Creating an author makes it `25 authors`, and deleting one brings it back to `24 authors`.

The count always reads `<n> authors`, so one author shows as `1 authors`. That matches the format you gave and the existing count on the Authors list page.

I checked the Project Builder schematics first and none fit. The closest match, `dashboard-section`, adds a new section to the Overview page rather than a count on an existing card, so I wrote the code by hand.
