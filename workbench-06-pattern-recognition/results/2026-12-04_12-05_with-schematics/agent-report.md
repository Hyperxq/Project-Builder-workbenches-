Authors now have an optional **Birth year** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (38 tests, including the new ones). I didn't run `pnpm test:e2e`, and there's no new Playwright spec for this field.

I added the field with the project's `author-field` generator and then made a few changes by hand:

- **Validation:** the rule lives in `domain/author.ts`. Any value that isn't a whole number from 1000 to 2100 shows `Must be a year from 1000 to 2100` under the input, and the form doesn't submit.
- **Forms:** the create and edit forms have a `Birth year (optional)` number input placed after Website. If you leave it empty, the author is saved without a birth year.
- **Mock API:** it stores the year as a number on create and on update.
- **Detail page:** shows a `Birth year` row with the year, or `—` when it isn't set.

**Things I added that you didn't ask for:**
- The mock API's own checks didn't cover this field, so a direct request with a year like 999, 2101, 1978.5 or `"1978"` would have been stored. It now returns 400 for those, as the API contract requires for invalid input.
- An update request that sends `birthYear: null` clears the stored year.

**Things to know:**
- Emptying the input on the edit form doesn't remove a year that's already saved; it keeps the old value. The Website field behaves the same way.
- The test output prints a lot of React `act(...)` warnings. These come from the existing tests too, not from this change.

**Tests added:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): storing the year on create and on update, and the 400 responses for invalid years.
- **Form and detail page** (new `author-birth-year.test.tsx`): the input is a number input marked optional; the error appears for 999, 2101 and 1978.5; 2100 is accepted; a year entered on create shows on the detail page; an empty input shows `—`; and the year can be set from the edit form.
