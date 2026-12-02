The author detail page now has a `Copy email` button next to the email. Clicking it copies the email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (80 tests). I didn't run the e2e tests (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

- **The button** (`author-detail-page.tsx`): a small ghost button with a copy icon, placed next to the email.
- **One addition you didn't ask for:** if the browser blocks the clipboard write (for example, permission denied), the page shows an error toast, `Could not copy email`, instead of failing silently.
- **Test** (`author-copy-email.test.tsx`): renders the real app at `/authors/2` and clicks the button. The first test checks that `writeText` is called once with `ursula@earthsea.io` and that `Email copied` appears. The second makes the clipboard write fail and checks that the error toast appears and the success toast doesn't.

The toast library keeps toasts in memory between tests, so a toast from the first test was still showing during the second. The new test file now clears toasts after each test.
