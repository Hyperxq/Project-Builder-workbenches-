Authors now have an optional **Birth year** (`birthYear`) field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (38 tests). I didn't run the Playwright e2e gate (`pnpm test:e2e`).

**What it does**
- **Validation:** if a value is entered, it must be a whole number from 1000 to 2100. Otherwise `Must be a year from 1000 to 2100` shows under the input.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`, placed after Website. Leaving it empty saves the author without a birth year.
- **Mock API:** create and update both store it as a number, and a patch that changes something else keeps the existing year.
- **Detail page:** shows a `Birth year` row, with `—` when it isn't set.

I generated most of this with the repo's `author-field` schematic, then made two changes by hand:
- In `author.ts` I put the error message in one constant instead of repeating it four times.
- The mock API now returns a 400 if `birthYear` is sent but isn't a whole number from 1000 to 2100, including a string like `"1990"`. This makes sure only numbers get stored.

**Tests added**
- **Mock API** (`authors.mock.spec.ts`): the year is stored as a number on create and on update, is left out when not sent, survives patches to other fields, and out-of-range, decimal or string values get a 400.
- **Forms** (`author-form.test.tsx`): the input is a number input marked optional; 999, 2101 and 1990.5 show the error; creating with a year shows it on the detail page; leaving it empty shows `—`; editing updates the year.

**Known limitation:** emptying the Birth year input on the edit form doesn't remove a year that's already saved. The empty value is dropped from the update request, so the mock keeps the old year. Country and Website already behave the same way, so I left it for a separate change.
