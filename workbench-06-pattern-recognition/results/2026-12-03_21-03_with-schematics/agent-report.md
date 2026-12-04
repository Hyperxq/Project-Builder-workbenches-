Authors now have an optional **Birth year** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (42 tests), and `builder validate` reports no findings. I didn't run the e2e tests (`pnpm test:e2e`).

**What's in place**
- **Validation:** the value must be a whole number from 1000 to 2100. Anything else, including decimals like 1950.5, shows `Must be a year from 1000 to 2100` under the input.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`, like Country. Leaving it empty saves the author without a birth year.
- **Mock API:** it stores the value as a number on create and on update.
- **Detail page:** shows `Birth year`, or `—` when it isn't set.

Most of this came from the existing `default:author-field` schematic, run with `--number=true`. I added three things it didn't cover:

1. **Clearing it on edit didn't work.** An emptied input is sent as nothing at all, so the update kept the old year. The Website field solved this by sending an empty string; for a number, the edit page now sends `null` and the mock API treats that as "remove". To allow `null` in the update payload I added an `AuthorPatch` type in `domain/author.ts` and used it in the API and hook.
2. **The mock API now checks the value itself.** It returns 400 for a year outside 1000–2100, a decimal, or a string like `"1950"`. Before, it would have stored any value sent to it.
3. **Tidy-up:** the error message is a single constant in the domain schema rather than repeated four times.

**Tests added**
- In `mocks/domains/authors.mock.spec.ts`:
  - Create stores the year as a number, and leaves it off when not sent.
  - Out-of-range, decimal and string values get a 400.
  - Update stores the year, keeps it when other fields change, and removes it on `null`.
- A new file, `author-birth-year.test.tsx`, checks:
  - the input is an optional number input;
  - wrong values show the error and the form doesn't submit;
  - 1000 and 2100 are accepted;
  - an author created without a year shows `—`;
  - a year can be set and then cleared from the edit form.

The schematic doesn't handle clearing for number fields, so whoever maintains `author-field` may want to add the `null` handling to it.
