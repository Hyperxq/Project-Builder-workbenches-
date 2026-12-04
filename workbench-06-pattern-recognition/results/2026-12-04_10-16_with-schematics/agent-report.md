The author detail page now has a `Copy email` button next to the email. Clicking it copies the author's email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (67 tests). I didn't run the end-to-end tests (`pnpm test:e2e`) and didn't add an end-to-end test.

- **Page** (`author-detail-page.tsx`): the button sits inside the Email row and uses the existing `Button` component with a copy icon. One addition you didn't ask for: if the browser blocks clipboard access, it shows an error toast `Could not copy email` instead of failing silently.
- **Test** (new `author-copy-email.test.tsx`): opens author 1 and clicks the button. It checks that `gabo@macondo.co` was passed to the clipboard and that `Email copied` appears. A second test covers the error toast.

I dropped one check from the error test: that `Email copied` does *not* appear. Toasts stay on screen from one test to the next, so the success toast from the first test was still showing and that check failed. Clearing toasts between tests would mean changing the shared test setup, which I left alone.

None of the project's code-generation templates covered a copy button, so I wrote this by hand.
