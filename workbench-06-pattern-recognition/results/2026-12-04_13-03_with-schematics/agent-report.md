Authors now have an optional **Birth year** field (`birthYear`), and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (40 tests). I didn't run the Playwright end-to-end tests (`pnpm test:e2e`).

**How it was built:** the project's `default:author-field` code generator covers this case. I ran it with its number option, and it added the field in four places:
- **Rules:** the field must be a whole number from 1000 to 2100, otherwise the form shows `Must be a year from 1000 to 2100` under the input.
- **Forms:** the create and edit forms have a `Birth year (optional)` number input, styled like Country. If it's left empty, the author is saved without it.
- **Mock API:** it stores the value as a number on create and on update.
- **Detail page:** it shows the value under `Birth year`, or `—` when it isn't set.

**Two changes I made by hand:**
- I moved the repeated error message into one constant and split the long validation line across several lines.
- The mock API now returns 400 when a birth year is out of range, not a whole number, or sent as text. This follows the project's rule that invalid requests get a 400. The previous field (Website) has no such server-side check.

**Tests added:**
- **Mock API:** saves the year as a number on create, leaves it unset when it isn't sent, saves it on update without changing other fields, and returns 400 for 999, 2101, 1978.5, `"1978"` and an out-of-range update.
- **Form and pages:** it's a number input marked optional; 999, 2101 and 1978.5 show the message and the form doesn't submit; the limits 1000 and 2100 are accepted; it works when left empty or filled in on create; it shows `—` when not set; and it can be set from the edit form.

**Limitation:** clearing an existing birth year in the edit form doesn't remove it — the old value is kept. Website behaves the same way, because empty fields are dropped from the request rather than sent as a clear. Fixing that would mean changing how the edit form sends empty fields.
