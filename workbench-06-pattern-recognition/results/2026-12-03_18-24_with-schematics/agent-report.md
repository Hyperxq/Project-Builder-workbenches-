Authors now have an optional **Birth year** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (37 tests), and the authors e2e spec passes too.

**How it was built:** the workspace already had a `default:author-field` generator for exactly this kind of change, so I ran it with `number=true`. It made these changes:
- **Schema:** `birthYear` is an optional whole number from 1000 to 2100. Any other value shows `Must be a year from 1000 to 2100`. Afterwards I moved the repeated message into one constant.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`. An empty input saves the author without a birth year; anything else is saved as a number.
- **Mock API:** create and update both store `birthYear` as sent.
- **Detail page:** a `Birth year` row, showing `—` when it isn't set.

**Tests added:**
- **Mock API** (`authors.mock.spec.ts`): create stores the year as a number, leaving it out stores nothing, and update sets it without touching the other fields.
- **Forms** (`author-form.test.tsx`):
  - it is a number input marked optional
  - 999, 2101 and 1950.5 show the error and keep you on the form
  - 1000 and 2100 are accepted
  - creating with a year shows it on the detail page, and creating without one shows `—`
  - editing the year shows it on the detail page
- **E2E** (`authors.spec.ts`): the edit flow now fills in Birth year and checks that it appears.

**Two limits you should know about**, both inherited from how Country and Website already work:
- **Clearing doesn't work on edit.** If you empty the Birth year input on the edit form, the field is left out of the update request, so the old year stays.
- **The mock API doesn't check the range.** Only the form enforces 1000–2100. A direct API call with an out-of-range year, or one sent as text, is stored as given.

Fixing either would mean changing the shared update/validation logic, so I left them alone.
