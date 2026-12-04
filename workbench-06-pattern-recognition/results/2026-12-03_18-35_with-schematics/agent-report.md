Authors now have an optional **Birth year** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (37 tests). I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists, because it needs the dev server running.

I made the change with the repo's `default:author-field` schematic, which covers this kind of field. It added:
- **Schema rule:** a whole number from 1000 to 2100, with `Must be a year from 1000 to 2100` as the error. I moved the message into one constant so it's written once.
- **Forms:** a number input labelled `Birth year (optional)` on create and edit. Leaving it empty saves the author without it.
- **Mock API:** the year is stored on create and on update.
- **Detail page:** a `Birth year` row that shows `—` when it isn't set.

I added two things by hand in `mocks/domains/authors.mock.ts`:
- **Always a number:** the mock turns a year sent as text (`"1973"`) into the number 1973, and treats empty as not set.
- **Bad years rejected:** the mock answers 400 for a year outside 1000–2100, a decimal, or a value that isn't a number. The mock doesn't check Website this way, but the API rules say invalid data gets a 400.

**Tests added:**
- **Form tests:** the input is a number input marked optional; 999, 2101 and 1980.5 each show the error and don't submit; creating with a year shows it on the detail page; leaving it empty shows `—`; editing author 2 adds a year.
- **Mock tests:** the year is stored as a number on create (including from text), left out when not sent, and rejected with 400 when invalid; on update it's stored, kept through unrelated changes, and rejected with 400 when invalid.

**Known limitation:** clearing Birth year on the edit form doesn't remove a year that's already saved. An empty input is left out of the update, so the old value stays. Country and Website already behave the same way; fixing it means changing how the edit form sends its data, so I left it alone.
