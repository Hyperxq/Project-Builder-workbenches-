Authors now have an optional **Birth year** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (43 tests). I didn't run the e2e suite (`pnpm test:e2e`), since you didn't ask for it.

**How it was built:** the project already had a schematic for adding an optional author field (`default:author-field`). I previewed what it would write, then ran it with key `birthYear`, label `Birth year`, the number option on, and the year rule. It changed four files:
- **Validation:** a set value must be a whole number from 1000 to 2100. Anything else shows `Must be a year from 1000 to 2100` under the input.
- **Create and edit forms:** a number input labelled `Birth year (optional)`, placed after Website. Left empty, the author saves without it.
- **Mock API:** saves `birthYear` as a number on create and on update.
- **Detail page:** a `Birth year` row, showing `—` when it isn't set.

**Tests added:**
- `mocks/domains/authors.mock.spec.ts`: the year is saved as a number on create, is absent when not sent, is saved on update, and survives an update that changes another field.
- `src/features/authors/presentation/author-birth-year.test.tsx` (new): the input is a number input marked optional; 999, 2101 and 1990.5 are rejected; 1000 and 2100 are accepted; creating with and without a year; `—` on the detail page; setting it and getting the error on the edit form.

**Limitations:**
- **A birth year can't be removed through the form.** If you clear the input on the edit form, the empty value isn't sent, so the saved year stays. Website and Country work the same way, so I left it as is.
- **The mock API doesn't check the year itself.** It relies on the form. A direct API call could save an out-of-range or non-number value, and it doesn't check Website either.

`builder validate` gave no useful result. Run without field values, the schematic fails with "key must be string", and the command still exits 0. The code itself was checked by the three commands above.
