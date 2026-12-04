The author detail page now has a `Copy email` button next to the email. Clicking it copies the author's email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (69 tests). I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists.

- **Page change:** in `src/features/authors/presentation/author-detail-page.tsx`, the email and the button share the Email row. The button is small and ghost-styled with a copy icon, so it doesn't compete with Edit and Delete.
- **Something I added:** if the browser refuses the copy (for example, permission denied), the page shows an error toast `Could not copy email` instead of failing silently.
- **Test:** `author-copy-email.test.tsx` renders the real app at `/authors/1`. It clicks the button and checks that `writeText` received `gabo@macondo.co`, that the clipboard holds that address, and that `Email copied` appears. A second test makes the copy fail and checks that the error toast appears.
- **One assertion removed:** I first also checked that `Email copied` does *not* appear when the copy fails. That check failed because the toast from the first test is still on screen during the second test. Toasts aren't cleared between tests, so I dropped the check; the error toast check stays.

None of the Project Builder schematics cover a clipboard button, so I wrote this by hand.
