The Authors card on the Overview page now shows the author count, for example `24 authors`, below its description. While the count is loading, the card shows no number. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (27 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate, because you didn't ask for it.

**How it works**
- **`use-authors.ts`:** a new `useAuthorsCount()` hook asks the authors list endpoint for one row per page and reads only its `total`. Because it is stored with the other author lists, creating or deleting an author already refreshes it, so I didn't need to change anything else.
- **`authors-count.tsx`** (new): a small component that renders nothing until the total arrives, then shows `<n> authors`.
- **`src/routes/index.tsx`:** the Authors card now shows that component below its description.

**The test** is in `authors-count.test.tsx` and has two cases:
1. Right after the Overview page renders, the card shows no number; once loaded, it shows `24 authors`.
2. After deleting an author on `/authors` and going back to `/`, the card shows `23 authors`.

The first case checks the loading state straight after the page renders and relies on the mock API answering a moment later. It passed in three separate runs.

None of the project's code generators covered adding a count to a card, so I wrote this by hand.
