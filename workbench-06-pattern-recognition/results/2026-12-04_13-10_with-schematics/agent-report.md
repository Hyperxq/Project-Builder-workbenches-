The author detail page now has a `Copy email` button next to the email. Clicking it calls `navigator.clipboard.writeText` with the author's email and shows the `Email copied` toast. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (63 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

- **Page** (`src/features/authors/presentation/author-detail-page.tsx`): the button is small and ghost-styled with a copy icon. If the browser refuses clipboard access, it shows a `Could not copy email` error toast instead. That error case wasn't in the request.
- **Test** (`author-detail-page.test.tsx`, new): it opens `/authors/1` in the real app, clicks the button, and checks that `gabo@macondo.co` was copied and the toast appeared.

None of the project's code generators covers a button like this, so I wrote it by hand.
