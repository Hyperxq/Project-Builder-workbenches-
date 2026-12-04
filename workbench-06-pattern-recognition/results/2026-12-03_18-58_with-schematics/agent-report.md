Authors now have an optional Birth year field (`birthYear`), and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (38 tests). I didn't run the Playwright e2e suite.

**How it was done:** I used the project's `default:author-field` schematic with `--number=true` and the year rule. It made these changes:
- **Rule:** the field must be a whole number from 1000 to 2100, otherwise it shows `Must be a year from 1000 to 2100`. I moved the repeated message into one constant in `author.ts` to make the line readable.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`. Leaving it empty saves the author without it; anything typed is saved as a number.
- **Mock API:** it stores `birthYear` on create and on update.
- **Detail page:** it shows a `Birth year` row, with `—` when the field isn't set.

**Tests added:**
- In `mocks/domains/authors.mock.spec.ts`: create stores the year as a number, create leaves it unset when it isn't sent, and update stores it without changing other fields.
- In `author-form.test.tsx`:
  - the label and number input are there
  - 999, 2101 and 1950.5 each show the error and the form doesn't submit
  - the limits 1000 and 2100 are accepted
  - creating with and without a year shows the right value on the detail page
  - saving a year from the edit form works

**Two limitations:**
- **Clearing doesn't work:** emptying the field on the edit form doesn't remove a year that's already saved. The empty value is left out of the update request and the mock keeps the old value. The existing Website field works the same way. Fixing it means sending an explicit "clear" value and handling it in the mock; say if you want that.
- **The mock API doesn't check the value:** it stores whatever it's sent, so the 1000–2100 rule only applies in the form, as it does for the other optional fields.

I also ran `builder validate default:author-field` as an extra check. It failed with "key must be string" because it was run without the schematic's inputs, so it says nothing about the generated code.
