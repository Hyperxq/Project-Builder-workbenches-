Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (44 tests). I did not run `pnpm test:e2e` (the end-to-end tests, which AGENTS.md lists as a fourth gate) or add birth year to the e2e spec.

- **Validation:** The rule is defined once, on the author schema: a whole number from 1000 to 2100. Every failure shows `Must be a year from 1000 to 2100`, including decimals and non-numbers. The mock API uses the same rule and answers 400 on create and on update. It also rejects a year sent as text, such as `"1950"`, so the stored value is always a number.
- **Forms:** The create and edit forms have a `Birth year (optional)` number input after Website. An empty input saves the author without a birth year.
- **Clearing it on edit:** Saving the edit form with the field emptied sends `birthYear: null`, and the mock API then removes the value. Without this, the update would keep the old year. This works the same way as the existing Website fix, which sends `''`. To allow `null`, I added an `AuthorPatch` type in the domain file, and the update hook and API call now use it.
- **Detail page:** It shows `Birth year`, with `—` when it isn't set.

**Tests added:**
- **Mock API:** storing it on create (including leaving it out), the 400 cases on create and update, accepting exactly 1000 and 2100, and setting, keeping and clearing it on update.
- **Forms and detail page:** it's an optional number input, out-of-range and decimal values are rejected on both forms, and creating with or without it shows the right value on the detail page. Also, setting and then clearing it from the edit form.

Clearing **Country** on the edit form is still broken. The emptied value is dropped before it reaches the mock API, so the old country is kept. I left that alone because it's outside this change.
