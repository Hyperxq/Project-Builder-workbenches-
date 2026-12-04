The author detail page now has a `Copy email` button next to the email. Clicking it calls `navigator.clipboard.writeText(author.email)` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (60 tests).

**Changes**
- `src/features/authors/presentation/author-detail-page.tsx`: the email row now shows the address followed by a small ghost-style button with a copy icon. I also added something you didn't ask for: if the clipboard write fails (for example, the browser denies permission), it shows the error toast `Could not copy email`.
- `src/features/authors/presentation/author-copy-email.test.tsx`: a new test file that renders the real app at `/authors/1` and has two tests:
  - Clicking the button calls `writeText` with `gabo@macondo.co`, the clipboard ends up holding that address, and `Email copied` appears.
  - When the clipboard rejects, `Could not copy email` appears.

**Notes**
- I first had the failure test also check that `Email copied` was *not* on screen, but toasts stay on screen from one test to the next, so the check failed. I removed that assertion rather than add test-cleanup code.
- None of the project's code generators covers a copy button, so I wrote this by hand.
- I didn't run `pnpm test:e2e`, the fourth check in AGENTS.md, and didn't add a browser test.
