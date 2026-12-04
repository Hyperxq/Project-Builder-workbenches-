The author detail page now has a `Copy email` button next to the email. Clicking it copies the author's email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (65 tests). I didn't run the Playwright e2e tests, which AGENTS.md also lists as a gate.

- **Change** (`author-detail-page.tsx`): a small ghost button with a copy icon, placed in the Email field.
- **One addition you didn't ask for:** if the browser refuses clipboard access, the page shows an error toast, `Could not copy email`, instead of failing silently.
- **Test** (new file `author-copy-email.test.tsx`): opens `/authors/1` in the real app and clicks the button. It checks that `writeText` gets `gabo@macondo.co`, that the clipboard then holds that address, and that `Email copied` appears. A second test makes the clipboard refuse and checks for the error toast.

The project's Project Builder schematics had nothing that fit this change; the only suggestion was a static-page generator. So I wrote the code by hand.
