The author detail page now has a **Copy email** button next to the email. Clicking it copies the email with `navigator.clipboard.writeText` and shows the toast "Email copied". `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (58 tests). I didn't run the e2e suite (`pnpm test:e2e`).

- **The button** (`src/features/authors/presentation/author-detail-page.tsx`): a small ghost-style button with a copy icon.
- **One addition you didn't ask for:** if the browser blocks clipboard access, the page shows an error toast, "Could not copy email", instead of failing silently.
- **The test** (`author-detail-page.test.tsx`, new): it opens `/authors/1` in the real app and clicks the button. It then checks three things: `writeText` was called with `gabo@macondo.co`, the clipboard now holds that address, and the "Email copied" toast appears.

None of the project's code generators covers a copy button, so I wrote this by hand.
