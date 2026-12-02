Authors now have an optional **Birth year** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (40 tests), and `builder validate` reports no problems. I didn't run the e2e suite (`pnpm test:e2e`).

I generated most of it with the project's `default:author-field` schematic, which fit this exactly:
- **Validation:** the field is a whole number from 1000 to 2100. Anything else shows `Must be a year from 1000 to 2100` under the input.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`. Leaving it empty saves the author without it.
- **Mock API:** create and update both store it.
- **Detail page:** shows it under `Birth year`, or `—` when it isn't set.

Two changes by hand on top of that:
- I moved the repeated error message into one constant in `author.ts`.
- In the mock API, a year sent as text (like `"1930"`) is now converted and stored as a number. An empty value or `null` is treated as not set.

**Tests added:**
- **Mock API:** saving with and without a birth year on create, saving on update without changing the other fields, and a year sent as text being stored as a number.
- **Forms:** the input is a number input marked optional; 999, 2101 and 1978.5 show the error; 1000 and 2100 are accepted; a set year and an empty one both show correctly on the detail page; editing the year works.

**Known gap:** emptying the Birth year input on the edit form doesn't remove a year that's already saved. The form drops the empty field from the update, so the old value stays. Website and Country behave the same way today. If you want clearing to work, the form would need to send an explicit empty value, and that should be fixed for all three fields together.
