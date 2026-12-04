The author detail page now has a **Copy email** button next to the email. Clicking it copies the author's email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` pass (13 files, 64 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

- **The button** (`author-detail-page.tsx`): a small ghost button with a copy icon, matching the page's existing buttons.
- **If copying fails:** this wasn't in the request. When the browser refuses clipboard access, the page shows an error toast, `Could not copy email`, instead of failing silently.
- **Test** (`author-copy-email.test.tsx`): opens the page for Gabriel García Márquez (author 1), clicks the button, and checks that `writeText` was called with `gabo@macondo.co` and that `Email copied` appears.

None of the project's code generators covered a copy button, so I wrote it by hand.
