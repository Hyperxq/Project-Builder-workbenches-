The author detail page now has a **Copy email** button next to the email. Clicking it copies the email with `navigator.clipboard.writeText` and shows the toast **Email copied**. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (69 tests).

**What changed**
- `src/features/authors/presentation/author-detail-page.tsx`: the button is small and plain-styled, with a copy icon, and sits next to the email. One addition you didn't ask for: if the browser refuses clipboard access, the user sees the error toast "Could not copy email" instead of the click failing silently.
- `src/features/authors/presentation/author-detail-page.test.tsx` (new): opens `/authors/1` in the full app and clicks **Copy email**. It checks that `writeText` was called with `gabo@macondo.co`, that the "Email copied" toast appears, and that the clipboard now holds that email.

**Notes**
- I didn't use a Project Builder schematic. The ones suggested add a badge, an external link button, a static page or a tabbed page, and none of them copies to the clipboard.
- I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists, or add an e2e test for the button.
