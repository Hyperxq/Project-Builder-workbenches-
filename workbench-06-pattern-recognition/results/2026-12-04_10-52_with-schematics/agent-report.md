The author detail page now has a **Copy email** button next to the email. Clicking it copies the author's email with `navigator.clipboard.writeText` and shows the toast "Email copied". I added a test for it, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (61 tests).

- **The button** (`author-detail-page.tsx`): a small ghost-style button with a copy icon, placed inline after the email.
- **One addition you didn't ask for:** if the browser blocks clipboard access, the page shows the error toast "Could not copy email" instead of failing silently.
- **The test** (new file `author-detail-page.test.tsx`): opens `/authors/1` in the real app, clicks **Copy email**, and checks that `gabo@macondo.co` was passed to `writeText`, is actually on the clipboard, and that "Email copied" appears.

I didn't run `pnpm test:e2e` (the fourth check AGENTS.md lists) and didn't add an e2e spec, since you asked for the other three.

None of the Project Builder schematics fit a copy-to-clipboard button (the closest one only opens a URL), so I wrote it by hand.
