The author detail page now has a **Copy email** button next to the email. Clicking it copies the author's email with `navigator.clipboard.writeText` and shows the toast **Email copied**. I added a test for it, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (65 tests). I did not run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

**Changes**
- `src/features/authors/presentation/author-detail-page.tsx`: the Email row now shows the address with a small Copy button beside it. If copying fails (for example, the browser blocks clipboard access), it shows an error toast, `Could not copy email`. You didn't ask for that, so remove it if you'd rather not have it.
- `src/features/authors/presentation/author-detail-page.test.tsx` (new): opens `/authors/1` in the real app, clicks **Copy email**, and checks three things:
  - `writeText` was called with `gabo@macondo.co`
  - the `Email copied` toast appears
  - the clipboard now holds the address

I checked the project's code generators first, and none of them covers a copy button, so I wrote this by hand.
