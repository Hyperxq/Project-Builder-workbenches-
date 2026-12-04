I added a `Copy email` button next to the email on the author detail page. Clicking it copies the email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (55 tests in 9 files). I didn't run the e2e tests (`pnpm test:e2e`).

- **The page:** the change is in `src/features/authors/presentation/author-detail-page.tsx`. The button is a small ghost-style button with a copy icon. One addition you didn't ask for: if the browser blocks clipboard access, the page shows an error toast, `Could not copy email`, instead of failing silently.
- **The test:** `author-detail-page.test.tsx` (same folder) opens author 1 (gabo@macondo.co) and clicks the button. It checks that `writeText` got the email, that the toast appears, and that the clipboard now holds the email. The failure toast has no test.

None of the project's code generators fit this change, so I wrote it by hand.
