The author detail page now has a `Copy email` button next to the email. Clicking it copies the author's email with `navigator.clipboard.writeText` and shows the toast `Email copied`. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (52 tests in 9 files). I didn't run `pnpm test:e2e`, which AGENTS.md lists as a fourth gate.

- **The button** (`src/features/authors/presentation/author-detail-page.tsx`) is small and low-key, with a copy icon. I also added something you didn't ask for: if the browser refuses to copy, it shows the error toast `Could not copy email`.
- **The test** (`src/features/authors/presentation/author-detail-page.test.tsx`) opens `/authors/1` in the real app and clicks the button. It checks that `writeText` was called with `gabo@macondo.co`, that the clipboard now holds that address, and that `Email copied` appears. The clipboard is the test library's built-in stand-in, so no app code is mocked.

None of the project's schematics cover this kind of change, so I wrote the code by hand.
