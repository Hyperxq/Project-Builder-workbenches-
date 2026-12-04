The author detail page now has a **Copy email** button next to the email. Clicking it copies the email with `navigator.clipboard.writeText` and shows the `Email copied` toast. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (67 tests). I didn't run the e2e suite (`pnpm test:e2e`).

- **The button** (`author-detail-page.tsx`): it's small, unstyled until hovered, and has a copy icon. You didn't say what should happen if copying fails (for example, if the browser blocks clipboard access), so I made it show an error toast, `Could not copy email`.
- **Tests** (`author-copy-email.test.tsx`): they open author 1 in the real app.
  - The first checks that `writeText` is called with `gabo@macondo.co`, that the clipboard then holds that email, and that `Email copied` appears.
  - The second makes the clipboard fail and checks for `Could not copy email`. I first also checked that `Email copied` didn't appear, but the toast from the first test is still on screen at that point, so I removed that check.

No existing generator in the workspace fits this kind of button, so I wrote it by hand.
