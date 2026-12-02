The author detail page now has a `Copy email` button next to the email. Clicking it copies the email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (60 tests). I didn't run the end-to-end tests (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

- **Page** (`author-detail-page.tsx`): the button is small and low-key, with a copy icon. One addition you didn't ask for: if the browser refuses clipboard access, it shows the error toast `Could not copy email` instead of failing silently.
- **Test** (`author-copy-email.test.tsx`): it opens author 1 in the real app and clicks the button. It then checks that `writeText` was called with `gabo@macondo.co`, that the toast appears, and that the clipboard holds the email.

None of the project's code generators covered a button like this, so I wrote it by hand.
