The Authors card on the Overview page now shows the total, e.g. `24 authors`, below its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests). I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists.

**What changed**
- **New `authors-count.tsx`** in `src/features/authors/presentation/`: it gets the total from the authors list endpoint, asking for a page size of 1 so it doesn't download the whole list. It shows nothing until the count has loaded, or if the request fails. The text format is the same as the Authors list page.
- **`src/routes/index.tsx`**: the card now uses that component, in small muted text under the description.
- **The count updates on its own:** creating or deleting an author already tells the app to re-fetch author lists, and that includes this count.

**Tests** (`authors-count.test.tsx`), all run on the real app against the mock API:
- The card shows `24 authors`.
- No number appears before the count loads.
- After creating an author, the Overview shows `25 authors`.
- After deleting one, it shows `23 authors`.

The sidebar also has a link named "Authors", so the tests look for the card inside the page's Entities section.

**Schematics:** none of the existing ones fit. The suggestion search offered `default:overview-card`, but only because the wording overlapped. That schematic adds a new card, and the Authors card already existed, so I didn't run it and wrote the change by hand. Whoever maintains `overview-card` may want to know it gets suggested for "show a count on an overview card" and "add an overview card test", which it doesn't do.
