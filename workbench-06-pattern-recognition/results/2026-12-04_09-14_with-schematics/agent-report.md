The author detail page now has a `Copy email` button next to the email. Clicking it copies the author's email with `navigator.clipboard.writeText` and shows the `Email copied` toast. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (58 tests, including the new one). I didn't run `pnpm test:e2e`.

- **Page** (`src/features/authors/presentation/author-detail-page.tsx`): the button is small and low-key, with a copy icon, matching the page's other buttons. One addition you didn't ask for: if the browser refuses clipboard access, it shows a `Could not copy email` error toast instead of failing silently.
- **Test** (`author-detail-page.test.tsx`, new): it opens `/authors/1` in the real app, clicks the button, and checks three things: `writeText` was called with `gabo@macondo.co`, the `Email copied` toast appears, and the clipboard now holds that address.

None of the project's code generators covered a copy-to-clipboard button. The closest one adds a button that opens a link, so I wrote this by hand.
