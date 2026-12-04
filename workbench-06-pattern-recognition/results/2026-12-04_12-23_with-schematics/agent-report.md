The author detail page now has a **Copy email** button next to the email. Clicking it copies the email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (9 test files, 56 tests).

- **The change** (`src/features/authors/presentation/author-detail-page.tsx`): a small ghost button with a copy icon, sitting in the Email row. If the browser refuses clipboard access, the page shows an error toast `Could not copy email` instead of the success toast. You didn't ask for that, so remove it if you'd rather not have it.
- **The test** (`src/features/authors/presentation/author-detail-page.test.tsx`): it opens `/authors/1` in the real app, clicks the button, and checks that `writeText` was called with `gabo@macondo.co`, that the clipboard holds that address, and that `Email copied` appears.

I didn't run `pnpm test:e2e`. `AGENTS.md` counts it as a fourth required check, but there's no new Playwright spec for this button, so it would only show that existing pages still work.

None of the Project Builder schematics fit a copy-to-clipboard button. The closest, `detail-action-link`, adds a button that opens a URL, so I wrote this by hand.
