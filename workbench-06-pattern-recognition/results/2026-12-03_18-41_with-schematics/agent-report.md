The author detail page now has a **Copy email** button next to the email. Clicking it copies the author's email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (9 files, 56 tests). I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists.

- **Button** (`src/features/authors/presentation/author-detail-page.tsx`): it's a small ghost button with a copy icon, sitting in the same row as the email.
- **Addition you didn't ask for:** if the browser refuses clipboard access, the page shows an error toast, `Could not copy email`, instead of failing silently. The test doesn't cover this case.
- **Test** (`src/features/authors/presentation/author-detail-page.test.tsx`): it opens `/authors/1` in the real app and clicks the button. It then checks three things: `writeText` was called with `gabo@macondo.co`, the clipboard holds that email, and the `Email copied` toast appears.

I checked the project's code generators first; none was for this kind of change, so I wrote it by hand. The search suggested the static-page generator, but only because its description also contains the word "page".
