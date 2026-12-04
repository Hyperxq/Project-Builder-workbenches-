The Authors card on the Overview page now shows the total below its description, for example `24 authors`. While the count loads, the card shows no number. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass. I didn't run the e2e suite (`pnpm test:e2e`).

**How it works**
- A new `useAuthorsCount()` hook in `use-authors.ts` requests a one-row page from the authors list endpoint and reads its `total`.
- The query is stored under the same key group as the authors list. Creating or deleting an author already marks that group for reloading, so the count updates without any extra wiring.
- A small `AuthorsCount` component (`authors-count.tsx`) shows `<n> authors` in small muted text. It shows nothing until the total arrives, and `src/routes/index.tsx` places it under the card's description.

**Tests:** `authors-count.test.tsx` has two tests:
- On the Overview page, no number shows at first, then the card shows `24 authors`.
- After deleting an author on `/authors` and going back to the Overview page, the card shows `23 authors`.

The text is always `<n> authors`, as you specified, so one author shows as `1 authors`. The Authors list page already words its count the same way.

No existing schematic covered this, so I wrote the code by hand.
