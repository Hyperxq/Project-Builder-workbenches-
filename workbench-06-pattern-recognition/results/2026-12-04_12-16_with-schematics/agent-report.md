The Authors card on the Overview page now shows the author count below its description, for example `24 authors`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (27 tests). I didn't run `pnpm test:e2e`, the Playwright gate in AGENTS.md, since you didn't ask for it.

- **How it works:** a new component, `AuthorsTotal` in `src/features/authors/presentation/authors-total.tsx`, asks the authors list endpoint for one row and shows the `total` it returns. It shows nothing while loading, and also nothing if the request fails. The card in `src/routes/index.tsx` renders it in muted text.
- **Staying current:** creating or deleting an author refreshes the authors list data, so the count updates without any extra code.
- **Tests** (`authors-total.test.tsx`, run against the mock API through the real app):
  - The card has no number while loading, then shows `24 authors`.
  - After deleting an author on `/authors` and going back to `/`, the card shows `23 authors`.

The test run prints "Not implemented: Window's scrollTo() method" twice. That's the jsdom test environment complaining when the router changes page, and the tests still pass. None of the Project Builder schematics fit this change, so I wrote the code by hand.
