Authors now have an optional **Birth year** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (46 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

**How it was built:** I used the repo's `default:author-field` schematic, a code generator registered in the project. I previewed its changes first and they covered all four layers, so I ran it with `key=birthYear`, `title="Birth year"` and `number=true`. It generated:
- **Validation:** a whole number from 1000 to 2100. Any other value shows `Must be a year from 1000 to 2100` under the input.
- **Forms:** a number input labelled `Birth year (optional)` on both the create and edit forms. Leaving it empty saves the author without it.
- **Mock API:** saves it on create and on update.
- **Detail page:** a `Birth year` row that shows `—` when it isn't set.

**What I changed by hand:**
- I split the generated validation onto several lines, with the error message defined once.
- The mock API now always stores the year as a number. A string like `"1990"` is converted to `1990`; empty or non-numeric values leave it unset.

**Tests:**
- `author-birth-year.test.tsx` (new) covers:
  - the input is a number input and is marked optional on both forms;
  - 999, 2101 and 1990.5 are rejected on create, and 3000 on edit;
  - 1000 and 2100 are accepted;
  - creating with and without a year;
  - the `—` on the detail page;
  - setting the year from the edit form.
- `authors.mock.spec.ts` has three new tests: the year is stored as a number on create, it is absent when not sent, and it is stored on update while other fields stay unchanged.

**Known limitation:** you can't remove a birth year from the edit form. Clearing the input leaves the old value in place, because an empty field isn't sent and the mock keeps the existing value. Country and Website already work the same way.
