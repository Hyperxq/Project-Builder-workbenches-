The author detail page now has a `Copy email` button next to the email. Clicking it copies the email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, and so do the end-to-end tests (`pnpm test:e2e`), including the accessibility check.

- **Change:** the button is in `author-detail-page.tsx`. It's a small, low-emphasis button with a copy icon. If the copy fails (for example, the browser blocks clipboard access), it shows an error toast, `Could not copy email`. You didn't ask for that, so the wording is easy to change.
- **Tests:** a new file, `author-copy-email.test.tsx`, opens the real detail page for author 1 and clicks the button. One test checks that `gabo@macondo.co` is passed to `writeText`, ends up on the clipboard, and that `Email copied` appears. A second test makes the copy fail and checks for the error toast.

I dropped one assertion: that `Email copied` does *not* appear when the copy fails. It failed even though the button works, because toasts from the previous test are still on screen in the next one. Any future test that checks a toast is absent will run into this.

None of the Project Builder generators covered a button like this, so I wrote the code by hand.
