The author detail page now has a `Copy email` button next to the email. Clicking it copies the author's email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (60 tests). I didn't run the e2e tests (`pnpm test:e2e`), which the project's guide also lists as a check.

- **The button:** in `src/features/authors/presentation/author-detail-page.tsx`. It's a small outline button with a copy icon, using the existing `Button` component.
- **One addition you didn't ask for:** if the browser refuses the copy (for example, clipboard permission is denied), the page shows an error toast, `Could not copy email`, instead of failing silently.
- **Test:** the new `author-detail-page.test.tsx` opens `/authors/1` in the real app and clicks `Copy email`. It checks that `writeText` received `gabo@macondo.co`, that the clipboard now holds that address, and that `Email copied` appears.

None of the project's code generators (schematics) covers a copy-to-clipboard button, so I wrote this by hand.
