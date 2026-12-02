Authors now have an optional **Birth year** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (40 tests). I didn't run the e2e suite (`pnpm test:e2e`).

I used the project's `author-field` generator (as a number field) for the main changes, then made two small fixes by hand.

**What changed:**
- **Validation:** an empty value is allowed. Any other value must be a whole number from 1000 to 2100, or the form shows `Must be a year from 1000 to 2100` under the input. That includes too low, too high, decimals and non-numbers.
- **Forms:** the create and edit forms have a `Birth year (optional)` number input, placed after Website. Leaving it empty saves the author without a birth year.
- **Mock API:** create and update both store the birth year as a number. My first hand fix: the API also turns text like `"1950"` into a number, and treats empty, `null` or non-numeric values as not set.
- **Detail page:** shows a `Birth year` row before Status, with `—` when it's not set.
- **Tidy-up:** my second hand fix was putting the error message in one shared constant (`src/features/authors/domain/author.ts`), so the generated one-line schema is easier to read.

**Tests added:**
- In `mocks/domains/authors.mock.spec.ts`: the birth year is stored as a number on create and on update, and is missing when left out.
- A new `author-birth-year.test.tsx`: the input is optional and a number input; 999, 2101 and 1950.5 are rejected; 1000 and 2100 are accepted; creating with a year or with none shows the year or `—` on the detail page; the year can be set from the edit form.

**One gap, same as Website:** clearing a birth year that's already saved, from the edit form, doesn't remove it. The form leaves an empty field out of the request, and the API only changes the fields it receives, so the old value stays. Website and Country behave the same way, so I didn't change it here. It can be fixed separately if you want clearing to work.
