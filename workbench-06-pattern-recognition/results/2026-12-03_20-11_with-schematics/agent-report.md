The Authors card on the Overview page now shows the author count below its description, for example `24 authors`. While the count is loading, that line is empty. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass; I didn't run the e2e tests (`pnpm test:e2e`).

**How it works**
- **The count:** a new hook, `useAuthorsCount` in `use-authors.ts`, asks the authors list endpoint for a single row and uses the total it returns.
- **Staying current:** the hook is stored with the authors list data, and creating or deleting an author already tells the app to reload that data. So the count updates without any extra code.
- **On the card:** a small new component, `authors-count.tsx`, shows the number, and `src/routes/index.tsx` places it on the card. The line keeps its height while empty, so the card doesn't shift when the number appears. If the request fails, it also stays empty.

**Tests** (`authors-count.test.tsx`, run against the full app)
- The card shows `24 authors` from the sample data.
- No number appears while the request is still pending.
- After deleting an author on the Authors page, the Overview shows `23 authors`.
- After creating one, it shows `25 authors`.

With one author the card reads `1 authors`, because I kept your `<n> authors` format exactly. The Authors list page already does the same thing.

None of the project's code generators fit this change, so I wrote it by hand.
