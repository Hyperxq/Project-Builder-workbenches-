The author detail page now has a `Copy email` button next to the email. Clicking it copies the email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (60 tests across 9 files).

- **Button** (`src/features/authors/presentation/author-detail-page.tsx`): a small ghost button with a copy icon, shown next to the email. I also added something you didn't ask for: if the browser refuses clipboard access, it shows an error toast, `Could not copy email`, so the click doesn't fail silently. The new test doesn't cover that failure case.
- **Test** (`src/features/authors/presentation/author-detail-page.test.tsx`): opens `/authors/1` in the real app, clicks `Copy email`, then checks that the toast appears and that the clipboard holds `gabo@macondo.co`. It uses the fake clipboard that Testing Library's user-event provides, so nothing in the app is mocked.

I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists, and I didn't add an end-to-end test. None of the existing generators fit this change, so I wrote it by hand.
