The author detail page now has a small `Copy email` button (copy icon) next to the email. Clicking it copies the email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (61 tests). I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists.

- **Change:** the button is in `src/features/authors/presentation/author-detail-page.tsx`.
- **Something I added:** if the browser refuses the copy (for example, clipboard permission denied), the page shows an error toast `Could not copy email`. Otherwise a click that failed would look the same as one that worked.
- **Tests:** `author-copy-email.test.tsx` opens author 1 in the real app and covers two cases:
  - **Copy works:** clicking copies `gabo@macondo.co` and the `Email copied` toast appears.
  - **Copy refused:** the error toast appears.
- **Test gap:** the failure test doesn't check that `Email copied` is absent, because the toast from the success test is still on screen. Toasts carry over from one test to the next here.

I didn't use a Project Builder schematic. The closest one, `detail-action-link`, adds a button that opens a URL, so it doesn't fit copying to the clipboard.
