Authors now have an optional `Pen name` field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass: 59 tests in 12 files, including the 6 new ones. I didn't run the Playwright gate (`pnpm test:e2e`).

**How it was built:** the workspace's `author-field` generator wrote the code. It added:
- **Data rule:** when set, a pen name must be non-empty text.
- **Forms:** a `Pen name (optional)` input on create and edit, next to the other optional fields. Leaving it empty saves the author without one.
- **Mock API:** on create and on update, surrounding spaces are trimmed and an empty or all-spaces value is stored as not set.
- **Detail page:** a `Pen name` row that shows `—` when it isn't set.

A check afterwards found no difference between the generated code and what the generator produces.

**Tests added (by hand):**
- `mocks/domains/authors.mock.spec.ts`: two tests. On create, the value is trimmed and all-spaces counts as not set. On update, the value is trimmed, other fields stay the same, and an empty value clears it.
- `src/features/authors/presentation/author-pen-name.test.tsx`: four tests. The form input is marked optional; creating with a pen name shows it trimmed on the detail page; creating with the input blank shows `—`; and setting it from the edit form shows it on the detail page.
