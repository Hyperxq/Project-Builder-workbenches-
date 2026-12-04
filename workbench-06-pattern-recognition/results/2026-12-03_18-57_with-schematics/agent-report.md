The Authors card on the Overview page now shows the author count, for example `24 authors`, below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests). I didn't run `pnpm test:e2e`.

**How it works**
- A new component, `src/features/authors/presentation/authors-count.tsx`, asks the authors list endpoint for a single row (`pageSize: 1`), since only the total is needed. It shows `<total> authors` and renders nothing until the total arrives. It also renders nothing if the request fails, so the card never shows a stale or placeholder number.
- `src/routes/index.tsx` places it under the card description, in the same muted small text style.
- The count stays up to date on its own: creating or deleting an author already refreshes every authors list request, and this one is included.

**Tests** (`src/routes/-index.test.tsx`)
1. The card shows `24 authors` from the seeded mock data.
2. While the request is held open, the card shows its title but no number. Once the request completes, the number appears (`7 authors` from a stubbed response).
3. After deleting an author on `/authors` and going back to Overview through the sidebar, the card shows `23 authors`.

**Project Builder:** none of the existing schematics fit this change. I previewed the two closest: `overview-card` adds a whole new card and `dashboard-section` adds a new section, so I wrote it by hand. This is a one-off change, so I didn't create a new schematic for it.
