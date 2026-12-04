Authors now have an optional **Birth year** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (38 tests). I didn't run the e2e tests (`pnpm test:e2e`).

I generated most of it with the project's `default:author-field` schematic, which follows the same pattern as the earlier Website field:
- **Validation:** `birthYear` is an optional whole number from 1000 to 2100. Anything else, including a non-numeric value, shows `Must be a year from 1000 to 2100`.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`. Leaving it empty saves the author without a birth year.
- **Mock API:** create and update both store it as a number.
- **Detail page:** shows a `Birth year` row, with `—` when it isn't set.

**One fix beyond the schematic:** the mock API wasn't checking the value, so it would have stored something like `3000` or `"1978"`. I added a check in `mocks/domains/authors.mock.ts`, and the API now returns 400 for a year that isn't a whole number from 1000 to 2100 or isn't sent as a number.

**New tests:**
- **Mock API:** saving and reading back the year as a number on create and update, leaving it out on create, 400s for 999, 2101, 1978.5 and `"1978"`, and 1000 and 2100 being accepted.
- **Forms and detail page:** the input is a number input marked optional, 999, 2101 and 1978.5 show the error and stay on the form, saving with and without a year works, and editing the year shows it on the detail page, as does the `—` when it's missing.

**Limitation:** emptying the Birth year box on the edit form doesn't remove a year that's already saved. The form leaves the empty field out of the update, so the API keeps the old value. Website and Country behave the same way when edited from the form. Fixing it would mean changing how the form sends empty fields, so I left it alone.
