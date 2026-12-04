I've added the optional **Birth year** field (`birthYear`) to authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (38 tests, including the 11 new ones). I didn't run the e2e tests (`pnpm test:e2e`), which AGENTS.md lists as a fourth check.

I used the project's `author-field` generator for the main changes, then fixed one problem by hand:

- **Rule:** a birth year must be a whole number from 1000 to 2100. Anything else shows `Must be a year from 1000 to 2100` under the input. The rule is in `author.ts`.
- **Forms:** the create and edit forms have a `Birth year (optional)` number input after Website. If it's left empty, the author is saved without a birth year.
- **Detail page:** a `Birth year` row before Status, showing `—` when it isn't set.
- **Mock API:** the year is saved on create and update. **The fix:** when you clear the field on the edit form, the request sends `null` to remove it, and the generated code would have saved that `null`. The mock now saves the value as a number, or leaves it unset when it's empty or `null`.

**Tests:**
- **Mock API (`authors.mock.spec.ts`):** the year is saved as a number on create, left unset when missing, changed on update, kept when other fields change, and removed when cleared.
- **Pages (new `author-birth-year.test.tsx`):** the input is a number input marked optional; 999, 2101 and 1990.5 are rejected with the message; 1000 and 2100 are accepted; creating with and without a year shows the right detail value; setting and then clearing it on the edit form works.

The mock API doesn't reject out-of-range years itself; only the form checks the range. That matches how Country and Website work.
