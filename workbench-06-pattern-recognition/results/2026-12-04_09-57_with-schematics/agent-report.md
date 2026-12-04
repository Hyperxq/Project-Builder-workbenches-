Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (42 tests). I didn't run the Playwright end-to-end tests (`pnpm test:e2e`), which you didn't ask for.

**What it does:**
- **Validation:** any value that isn't a whole number from 1000 to 2100 shows `Must be a year from 1000 to 2100` under the input, and the form doesn't submit.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`, after Website. Leaving it empty saves the author without a birth year.
- **Mock API:** it stores the year as a number on create and on update. If a request doesn't include the year, an update keeps the existing value.
- **Detail page:** shows a `Birth year` row, with `—` when it isn't set.

Most of this came from the project's `default:author-field` generator, which adds the field to the schema, the forms, the mock API and the detail page. I added two things it didn't do:

1. **Clearing the year on edit.** With only the generated code, emptying the input on the edit form would leave the old year saved, because the field was simply left out of the update. The form now sends `birthYear: null` when the input is empty, and the mock treats `null` as "not set". To allow this, the create/update payload type accepts `null` for `birthYear`; the stored author type still doesn't. Website does the same thing by sending an empty string.
2. **Server-side checking.** The mock API now rejects a birth year that isn't a whole number from 1000 to 2100 with a 400 error, on both create and update. Before, it accepted any value.

**Tests added:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): the year is stored as a number on create, left out when not sent, and rejected with a 400 when out of range, not a whole number or a string. On update it can be set, is kept when not sent, and is cleared with `null`.
- **Form and detail page** (`author-form.test.tsx`): the input is a number input labelled optional, the error shows for 999, 2101 and 1978.5, and 2100 is accepted. Creating with and without a year shows the year or `—` on the detail page, and a year can be set on edit and then cleared.
