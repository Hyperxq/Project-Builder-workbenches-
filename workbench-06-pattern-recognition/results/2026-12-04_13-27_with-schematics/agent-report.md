The Authors card on the Overview page now shows the author count (for example `24 authors`) below its description. It shows no number while the count loads. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (27 tests, run three times). I didn't run the browser tests (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

**What changed**
- **`src/features/authors/presentation/authors-count.tsx`** (new): a small component that asks the authors list endpoint for one row and shows the `total` it returns. It renders nothing until that answer arrives, and also nothing if the request fails.
- **`src/routes/index.tsx`**: adds the count to the card in muted small text.
- Because the count uses the existing authors list query, creating or deleting an author refreshes it automatically.

**Tests** (`authors-count.test.tsx`)
- The card shows no number at first, then `24 authors`.
- After deleting an author on the list page and going back to `/`, the card shows `23 authors`.

The "no number at first" check depends on the mock API not having answered yet when the check runs. That held on all three runs, but it is the part of the test most likely to fail by chance.

None of the project's code generators fit this change, so I wrote it by hand.
