The author detail page now has a **Copy email** button next to the email. Clicking it copies the author's email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (74 tests). I didn't run `pnpm test:e2e`, the fourth gate listed in AGENTS.md, because you only asked for those three.

- **Change:** in `src/features/authors/presentation/author-detail-page.tsx` the button is small, uses the ghost style and has a copy icon.
- **Something I added:** if the browser blocks clipboard access, it shows an error toast `Could not copy email` instead of failing silently.
- **Test:** `author-copy-email.test.tsx` opens author 1 in the real app and clicks the button. It checks three things: `writeText` was called with `gabo@macondo.co`, the `Email copied` toast appears, and the clipboard holds that email.

I didn't use a Project Builder schematic. None of them adds a copy-to-clipboard button; the closest one, `detail-action-link`, adds a button that opens a URL.
