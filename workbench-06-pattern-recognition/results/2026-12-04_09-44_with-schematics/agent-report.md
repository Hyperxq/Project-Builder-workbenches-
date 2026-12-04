Authors now have an optional **Birth year** field, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (44 tests). I didn't run the e2e suite (`pnpm test:e2e`), and I didn't add an e2e test for the field.

**How I built it:** the repo has a reviewed schematic for this, `default:author-field`. I ran it with `number=true`, and it made the changes in four places:
- **Rules:** `birthYear` must be a whole number from 1000 to 2100, and every way it can be wrong shows `Must be a year from 1000 to 2100`. I moved that message into a constant so the long generated line is readable.
- **Forms:** the create and edit forms have a `Birth year (optional)` number input. Leaving it empty saves the author without it.
- **Mock API:** create and update store it as a number.
- **Detail page:** shows `Birth year`, with `—` when it isn't set.

**One fix beyond the schematic:** the mock API checks incoming data with its own hand-written rules, not the form's. As generated, it would have saved `999`, `1990.5` or the text `"1990"`. The new tests caught this, so I added a check that rejects those with a 400 on both create and update.

**Tests added:**
- **Mock API (`authors.mock.spec.ts`):** the year is stored as a number on create and on update; leaving it out stores nothing; `999`, `2101`, `1990.5` and `"1990"` are rejected; 1000 and 2100 are accepted.
- **Forms (`author-form.test.tsx`):** the input is a number input marked optional; bad values show the error and keep you on the form; creating with and without a year works; the detail page shows `—` when the year isn't set; a year entered on the edit form is saved.

**Things to know:**
- **Clearing a saved year on the edit form doesn't remove it.** An empty input isn't sent, and an update only changes the fields it receives, so the old year stays. Clearing Website and Country behaves the same way today, so I kept it consistent rather than change that here.
- **Suggestion for the schematic's owner:** `author-field` with `number=true` doesn't add the matching check to the mock API's rules, which is why I added it by hand. It would be worth adding to the schematic.
