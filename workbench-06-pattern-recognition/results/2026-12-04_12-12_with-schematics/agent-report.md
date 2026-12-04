The author detail page now has a **Copy email** button next to the email. Clicking it copies the author's email with `navigator.clipboard.writeText` and shows the toast **Email copied**. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (13 test files, 62 tests). I didn't run the Playwright end-to-end suite (`pnpm test:e2e`).

- **Change:** in `author-detail-page.tsx`, the button is a small ghost button with a copy icon on the same line as the email. I also added something you didn't ask for: if the browser refuses clipboard access, the page shows an error toast, **Could not copy email**, instead of failing silently. No test covers that failure path.
- **Test:** the new `author-copy-email.test.tsx` opens author 1. It checks that the button sits next to `gabo@macondo.co`, then clicks it. It confirms that `writeText` received that email, that the clipboard now holds it, and that the toast appears.

None of the Project Builder schematics covers a copy button, so I wrote the code by hand.
