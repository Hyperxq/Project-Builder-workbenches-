The Authors card on the Overview page now shows `<n> authors` (e.g. `24 authors`) under its description. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (30 tests). I didn't run `pnpm test:e2e`, which AGENTS.md lists as a fourth check.

**How it works**
- **The count:** a new `useAuthorsCount()` hook in `src/features/authors/application/use-authors.ts` asks the authors list endpoint for a single row (`pageSize: 1`) and reads `total` from the response.
- **Keeping it current:** the count is cached under the same key as the authors lists. Creating or deleting an author already refreshes those, so the card is up to date when you come back to `/`.
- **The card:** `src/routes/index.tsx` shows the line only once the count has arrived. While it loads there's no number and no placeholder text.

**Tests** — new file `src/features/authors/presentation/overview-author-count.test.tsx`, run against the real app and mock server:
- The card shows `24 authors` from the starting data.
- No number appears while the request is held back, and `7 authors` appears once it's released.
- Deleting an author and going back to `/` shows `23 authors`.
- Creating an author and going back to `/` shows `25 authors`.

None of the project's code templates fit: the closest, `overview-card`, adds a new card rather than changing an existing one, so I wrote this by hand. The `Not implemented: Window's scrollTo()` messages in the test output were already there before this change.
