Authors now have an optional Birth year field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (42 tests). I didn't run `pnpm test:e2e`.

I started from the repo's `author-field` generator, which covers this exact pattern (number input, stored as a number), then added to what it produced:

- **Schema** (`domain/author.ts`): `birthYear` is optional and must be a whole number from 1000 to 2100. Anything else shows `Must be a year from 1000 to 2100` under the input.
- **Forms**: the create and edit forms have a `Birth year (optional)` number input, styled like Country. An empty input saves the author without it.
- **Mock API** (`authors.mock.ts`): stores the value as a number on create and on update. It accepts a year sent as text like `"1950"` and converts it. An empty value or `null` means not set.
  - I also made the mock reject years outside 1000–2100 with a 400 error, matching how it already rejects other bad input. You didn't ask for that.
- **Detail page**: a `Birth year` row before Status, showing `—` when not set.

**Tests:**
- `author-birth-year.test.tsx` (new) checks:
  - the input is a number input labelled optional;
  - 999, 2101 and 1980.5 show the error and keep you on the form;
  - 1000 and 2100 are accepted;
  - creating with a year shows it on the detail page, and creating without one shows `—`;
  - a year set from the edit form shows on the detail page.
- `authors.mock.spec.ts` gained tests for storing the year on create and update, keeping it when other fields change, rejecting invalid years with 400, and clearing it with `null`.

**Gap:** if an author already has a birth year and you empty the input on the edit form, the old year is kept. The empty value is left out of the update request, so the mock keeps what it had. Country and Website already behave the same way. The mock does clear the year when it's sent as `null`, so the fix is for the form to send `null` for emptied fields. I didn't change that because it affects all three fields, not just this one.
