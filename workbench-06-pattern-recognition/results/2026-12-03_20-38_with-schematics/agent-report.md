Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (41 tests); I didn't run the e2e suite (`pnpm test:e2e`).

I generated most of it with the project's `default:author-field` generator, set to a number field:
- **Validation:** the author schema accepts only a whole number from 1000 to 2100. Every way of failing (out of range, not whole, not a number) shows `Must be a year from 1000 to 2100` under the input.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`, like Country. If it's left empty, the author is saved without a birth year.
- **Mock API:** create and update store it as a number.
- **Detail page:** it appears under `Birth year`, or `—` when not set.

**One addition you didn't ask for:** the mock API checks fields with its own code, not the form's schema, so I added a birth year check there too. It now returns a 400 error for an invalid value, which matches how the project's API is meant to handle bad input.

**Tests added:**
- **Mock API:** create stores the year as a number, leaving it out works, 999 / 2101 / 1978.5 / `"1978"` are rejected with 400, and update stores the year without changing other fields and rejects 3000.
- **Forms and detail page:** the input is a number input marked optional, out-of-range and non-whole values show the message and keep you on the form, creating with and without a year shows the year or `—` on the detail page, and you can set the year from the edit form.

**Limitation:** on the edit form, clearing a birth year that was already set doesn't remove it. The empty input sends nothing, so the API keeps the old value. Country and Website already behave this way; fixing it would mean the form sends an explicit "cleared" value for these fields.
