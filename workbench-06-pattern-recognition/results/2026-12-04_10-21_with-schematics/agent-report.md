Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (43 tests). I didn't run the Playwright e2e tests (`pnpm test:e2e`), and there's no e2e test for this field.

**What was added.** Most of the work came from the project's `default:author-field` generator, which I ran for `birthYear` as a number field:
- **Schema:** the value is optional, but when set it must be a whole number from 1000 to 2100. Every failure shows `Must be a year from 1000 to 2100`.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`, with the error shown under it. Leaving it empty saves the author without a birth year.
- **Mock API:** it stores the value on create and on update.
- **Detail page:** there's a `Birth year` row that shows `—` when the value isn't set.

**Changes I made by hand on top of that:**
- The mock API always stores the year as a number. A numeric string like `"1978"` is converted, and an empty value or `null` means "not set".
- The mock API rejects a birth year that isn't a whole number from 1000 to 2100 with a 400 error. You didn't ask for this; I added it because the project's API rules say invalid data gets a 400.

**Tests:**
- `mocks/domains/authors.mock.spec.ts`: storing on create and update, the value being a number, a string being converted, the value kept when other fields are updated, clearing it with `null`, and 400 errors for out-of-range or non-whole years.
- `src/features/authors/presentation/author-birth-year.test.tsx` (new): the input is a number input marked optional; 999, 2101 and 1990.5 are rejected; 2100 is accepted; creating with and without a year; the `—` on the detail page; setting the year from the edit form; and rejecting an out-of-range year on the edit form.

**Known limitation:** emptying the birth year on the edit form doesn't remove a saved year. The form sends nothing for that field, so the API keeps the old value. The Website field already works the same way, and your request didn't cover clearing. Fixing it would mean the form sends an explicit empty value (`null`) and the schema accepts it.
