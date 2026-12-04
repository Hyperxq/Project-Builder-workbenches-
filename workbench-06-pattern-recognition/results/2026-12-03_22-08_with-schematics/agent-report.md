Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (37 tests). I didn't run `pnpm test:e2e`, and I didn't add an e2e test.

I generated most of it with the project's `author-field` schematic and then reviewed what it wrote:
- **Validation:** an empty input saves the author without a birth year. Any value outside whole numbers from 1000 to 2100 shows `Must be a year from 1000 to 2100` under the input.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`, after Website.
- **Mock API:** create and update store the value as a number.
- **Detail page:** shows a `Birth year` row, with `—` when it isn't set.

Two additions of my own:
- **Server-side check:** the mock API didn't check the new field, so it would have stored a string like `"1978"` as-is. Create and update now return 400 unless the value is a whole number from 1000 to 2100.
- **Tidying:** the generated schema was one very long line, so I put the error message in a constant and split the rules across lines.

New tests:
- **Mock API:** saves on create, leaves it unset when omitted, saves on update, and rejects 999, 2101, 1978.5, `"1978"` and an out-of-range update with 400.
- **Pages:** the form has a number input marked optional, bad values show the error message, and saving with or without a year works. The detail page shows `—` when unset, and the edit form can set the year.

**Known gap:** clearing a birth year on the edit form won't remove a saved value. The empty field isn't sent at all, so the mock keeps the old value. Website already has the same problem. You didn't ask for clearing, so I left it alone; fixing it means sending `null` for cleared fields and having the mock treat that as "unset".
