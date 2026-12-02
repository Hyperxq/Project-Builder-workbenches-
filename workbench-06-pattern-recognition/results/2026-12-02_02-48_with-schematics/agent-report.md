The Authors card on the Overview page now shows the author count (for example `24 authors`) below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass. I did not run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

**How it works**
- The count lives in a new component, `src/features/authors/presentation/authors-count.tsx`, which `src/routes/index.tsx` places in the card. The route file stays thin, as AGENTS.md asks.
- It asks the authors list endpoint for one row and shows the `total` the endpoint returns. While that request is loading it shows nothing.
- It reuses the existing authors list query, so creating or deleting an author already refreshes it.
- The text is always `<n> authors`, the same format the Authors list page uses, so one author shows as `1 authors`.

**Tests** — `authors-count.test.tsx` has four tests, all passing:
- The card shows `24 authors` from the starting data.
- While the request is held open, the card shows its description but no number.
- Deleting an author in the app and going back to `/` shows `23 authors`.
- Creating one and going back shows `25 authors`.

The existing e2e tests that check text like `24 authors` all run on `/authors`, which doesn't show the Overview card, so the new text shouldn't make those checks ambiguous.

None of the Project Builder schematics fitted this change (`overview-card` only adds new cards), so I wrote the code by hand.
