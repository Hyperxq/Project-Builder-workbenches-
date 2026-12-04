The author detail page now has a **Copy email** button next to the email. Clicking it copies the address with `navigator.clipboard.writeText` and shows the toast "Email copied". `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (61 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**The change** (`src/features/authors/presentation/author-detail-page.tsx`):
- The button is small and low-key, with a copy icon, and sits inline in the Email field.
- I also added something you didn't ask for: if the browser blocks clipboard access, the page shows a "Could not copy email" error toast instead of failing silently.

**The test** (new file `author-detail-page.test.tsx`) opens `/authors/1` in the real app with the mock backend and clicks **Copy email**. It checks that:
- `writeText` was called with `gabo@macondo.co`
- the "Email copied" toast appears
- the clipboard now holds that address

**Notes:**
- I looked for a Project Builder schematic first. The only one suggested adds a new static page, so it didn't fit and I wrote this by hand.
- The test run prints "Not implemented: Window's scrollTo()" warnings. They come from the test environment and appear without my change too.
