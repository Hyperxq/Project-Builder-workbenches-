The Authors card on the Overview page now shows the author count, e.g. `24 authors`, below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (31 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

**How it works**
- A new component, `src/features/authors/presentation/authors-count.tsx`, asks the authors list endpoint for one row and shows the `total` it returns. It shows nothing until that answer arrives.
- `src/routes/index.tsx` places it under the card description, in small muted text.
- The count is stored with the other authors lists, so creating or deleting an author refreshes it.

**Tests** (`src/routes/-index.test.tsx`) cover four cases:
- The card shows `24 authors` from the sample data.
- While the request is held open, the card shows no number; once it's released, the number appears.
- Deleting an author in the app drops the card to `23 authors`.
- Creating an author raises it to `25 authors`.

All four fail when the card change is removed, so they do check the feature.

I didn't use any of the Project Builder schematics. The closest ones add a new card or section, or test a hook, and none adds something to an existing card.
