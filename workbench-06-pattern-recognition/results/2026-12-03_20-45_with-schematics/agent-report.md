The author detail page now has a `Copy email` button next to the email, and a test covers it. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (62 tests). I didn't run the Playwright suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

- **Button** (`author-detail-page.tsx`): a small ghost button with a copy icon, placed right after the email. Clicking it calls `navigator.clipboard.writeText(author.email)` and shows the toast `Email copied`.
- **One addition you didn't ask for:** if the copy fails (for example, the browser blocks clipboard access), it shows an error toast saying `Could not copy email` instead of failing silently.
- **Test** (`author-detail-page.test.tsx`): opens `/authors/1` in the real app, clicks the button, and checks that `writeText` was called with `gabo@macondo.co`, the toast appears, and the clipboard holds that email.

I wrote this by hand because none of the project's code generators covers a copy button.
