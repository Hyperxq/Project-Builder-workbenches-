Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (36 tests), and `builder validate` reports no findings. I didn't run the e2e tests (`pnpm test:e2e`).

**How it was built:** I used the project's existing `default:author-field` generator with the number option on. It added:
- **Validation:** the rule in the author schema. Any value that isn't a whole number from 1000 to 2100 shows `Must be a year from 1000 to 2100`.
- **Forms:** a `Birth year (optional)` number input on the create and edit forms, placed after Website. Leaving it empty saves the author without a birth year.
- **Mock API:** saves the value as a number on create and on update.
- **Detail page:** a `Birth year` row, showing `—` when it isn't set.

**One addition the generator doesn't cover:** the mock API's validation is written by hand and ignores optional fields, so at first it accepted any year. I added a check to `mocks/domains/authors.mock.ts`: a `birthYear` that isn't a whole number from 1000 to 2100 now gets a 400, including strings like `"1950"` and `null`. That keeps the stored value always a number. If `author-field` is used for more number fields, this check is worth adding to the generator.

**Tests added:**
- **Mock API** (`authors.mock.spec.ts`): the year is stored as a number on create and update, missing means not set, an unrelated update keeps it, and out-of-range, decimal or string years get a 400.
- **Forms** (`author-form.test.tsx`):
  - Create: the input is a number input marked optional; an out-of-range or decimal year shows the error; a year shows up on the detail page; empty shows `—`.
  - Edit: a year can be saved and shows on the detail page; an out-of-range year shows the error.

**Limitation:** on the edit form, emptying a year that was already set doesn't remove it — the old value is kept. Website works the same way, because an empty input isn't sent with the update. The request didn't ask for clearing; it would be a small follow-up if you want it.
