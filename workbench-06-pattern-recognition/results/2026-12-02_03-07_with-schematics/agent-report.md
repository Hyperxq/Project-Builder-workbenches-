The author detail page now has a `Copy email` button next to the email. Clicking it copies the email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (9 test files, 60 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

- **Page change** (`author-detail-page.tsx`): the button is a small ghost button with a copy icon, placed after the email address. I also added one thing you didn't ask for: if the browser refuses the copy, it shows the error toast `Could not copy email` instead of failing silently.
- **Test** (new `author-detail-page.test.tsx`): it opens `/authors/1`, clicks `Copy email`, and checks that `writeText` got `gabo@macondo.co`, that the `Email copied` toast appears, and that the clipboard holds that address. It uses the real app and mock API, as the other page tests do.

I checked the Project Builder schematics first, but none covered a copy button or a detail-page test, so both changes are hand-written.
