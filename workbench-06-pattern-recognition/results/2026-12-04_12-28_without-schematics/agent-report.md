Authors now have an optional **Birth year** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (42 tests). I didn't run the Playwright end-to-end tests (`pnpm test:e2e`), since you didn't ask for them.

- **Rule:** `birthYear` is optional, but if set it must be a whole number from 1000 to 2100. Anything else (999, 2101, 1950.5, or non-numeric input) shows `Must be a year from 1000 to 2100` under the input.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`, after Website. Leaving it empty saves the author without a birth year.
- **Mock API:** it checks the value against the same rule and stores it as a number on create and on update. An invalid value gets a 400, and so does a year sent as text like `"1950"`. I chose to reject text rather than convert it to a number.
- **Clearing on edit:** an update only changes the fields it sends, so emptying the box would otherwise keep the old year. The edit page sends `birthYear: null` instead, and the mock treats that as "not set". I added an `AuthorPatch` type for update requests so `null` is allowed there.
- **Detail page:** a `Birth year` row, showing `—` when it isn't set.

**Tests added:**
- **Mock API tests:** storing the year as a number on create, bounds 1000 and 2100, rejecting invalid values with 400, and setting, keeping and clearing it on update.
- **Form tests:** the input is an optional number input, the error shows for out-of-range and decimal values, creating with and without a year, the detail page, and setting then clearing the year from the edit form.

The changes are in the author domain schema, the API and query-hook types, the form, the edit and detail pages, and the mock.
