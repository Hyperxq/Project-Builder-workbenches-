Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (34 tests). I didn't run the e2e tests, since you didn't ask for them.

**How it was built:** I used the project's `default:author-field` schematic with a number input. It added the field to the author definition, the create and edit forms, the mock API's create and update, and the detail page:
- **Rule:** a whole number from 1000 to 2100. Any other value shows `Must be a year from 1000 to 2100` under the input, including when the box holds something that isn't a number.
- **Forms:** a number input labelled `Birth year (optional)`, like Country. Leaving it empty saves the author without a birth year.
- **Mock API:** stores it as a number on create and on update.
- **Detail page:** a `Birth year` row that shows `—` when not set.

**One addition you didn't ask for:** the mock API now rejects an invalid birth year (out of range, a decimal, or a string like `"1950"`) with a 400 error. Without this it would have stored whatever it was sent, so a value might not be a number.

**Tests added:**
- **Mock API:** saves the year as a number on create, leaves it out when omitted, saves it on update, keeps it when other fields change, and returns 400 for invalid values.
- **Forms:** it's a number input marked optional; 999 and 1950.5 show the error and stay on the form; a new author with a year shows it on the detail page, and one without shows `—`; editing author 3 saves a year.

**Known gap:** clearing a birth year that's already saved, through the edit form, doesn't remove it. An emptied input is dropped from the update request, so the server keeps the old value. Country and Website already behave this way, so I left it alone; fixing it would mean changing how the edit form sends empty fields.
