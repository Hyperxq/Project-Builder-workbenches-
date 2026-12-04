The author detail page now has a `Copy email` button next to the email. Clicking it copies the author's email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (67 tests). I didn't run `pnpm test:e2e`, which AGENTS.md lists as a fourth gate.

- **Page** (`author-detail-page.tsx`): it's a small low-emphasis button with a copy icon, inside the Email row. One addition you didn't ask for: if the browser refuses clipboard access, it shows an error toast, `Could not copy email`, instead of failing silently.
- **Test** (`author-copy-email.test.tsx`, new): it opens author 2 in the real app and clicks the button. It checks that `writeText` got `ursula@earthsea.io`, that the clipboard holds that email, and that `Email copied` appears. A second case makes the clipboard refuse and checks for the error toast.

Toasts from one test stay on screen into the next test, so the failure test can't check that `Email copied` is absent. It checks that the copy was attempted and the error toast appeared instead.

None of the Project Builder schematics did this (the closest, `detail-action-link`, opens a URL), so I wrote it by hand.
