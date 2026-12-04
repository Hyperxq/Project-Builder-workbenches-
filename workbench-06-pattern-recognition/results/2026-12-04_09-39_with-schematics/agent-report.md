The author detail page now has a **Copy email** button next to the email. Clicking it copies the email with `navigator.clipboard.writeText` and shows the toast "Email copied". `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, including the new test (60 tests in total). I didn't run the e2e suite (`pnpm test:e2e`).

- **Page** (`author-detail-page.tsx`): the button is small and low-key so it sits on the same line as the address without crowding it. I also added something you didn't ask for: if the clipboard write fails (for example, the browser blocks clipboard access), it shows an error toast "Could not copy email" instead of failing silently.
- **Test** (`author-detail-page.test.tsx`): it opens `/authors/1` in the real app and clicks the button. It then checks that `writeText` was called with `gabo@macondo.co`, that the clipboard holds that address, and that "Email copied" appears.

None of the project's code generators fit a copy-to-clipboard button (the closest one adds a button that opens a link), so I wrote this by hand.
