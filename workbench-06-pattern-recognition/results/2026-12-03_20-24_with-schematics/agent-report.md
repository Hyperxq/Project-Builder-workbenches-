Authors now have an optional **Birth year** field, and typecheck, lint and tests all pass (40 tests). I didn't run the e2e tests (`pnpm test:e2e`), which the repo also counts as a gate.

I generated the field with the repo's `author-field` schematic and then checked its output against your spec:
- **Validation:** an empty input is allowed. Any value that isn't a whole number from 1000 to 2100 shows `Must be a year from 1000 to 2100` under the input.
- **Forms:** create and edit both have a number input labelled `Birth year (optional)`, placed after Website. Leaving it empty saves the author without a birth year.
- **Mock API:** create and update both store `birthYear` as a number.
- **Detail page:** shows a `Birth year` row, with `—` when it isn't set.

**New tests:**
- **Mock API** (`authors.mock.spec.ts`): the year is stored as a number on create and on update, can be read back, and is left out when not sent.
- **Forms and detail page** (`author-form.test.tsx`): the input is a number input marked optional; 999, 2101 and 1950.5 are rejected with the message; 1000 and 2100 are accepted. They also cover creating with a year and seeing it on the detail page, creating without one and seeing `—`, the `—` for an existing author, and saving a year from the edit form.

**Known gap:** in the edit form, clearing a birth year that is already saved does not remove it. An empty input sends nothing, and the mock's update keeps the old value. Website already behaves this way. Fixing it would mean sending an explicit "clear this field" value, which changes the update contract, so I left it alone. Say if you want it.
