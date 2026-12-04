Authors now have an optional **Birth year** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (47 tests, including the new ones). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

**How it was built:** most of it came from the repo's `default:author-field` schematic. I used its number option and gave it a schema for a whole number from 1000 to 2100, with the message `Must be a year from 1000 to 2100`. That added:
- the field to the author schema;
- a `Birth year (optional)` number input on the create and edit forms, where an empty input means no value;
- storing it as a number in the mock API on create and on update;
- a `Birth year` row on the detail page that shows `—` when the year isn't set.

**Two things I added by hand, because the schematic doesn't cover them:**
- **Clearing the year on edit.** An update only changes the fields it sends, so emptying the input would have kept the old year. The edit page now sends `birthYear: null` in that case, the same way Website is cleared by sending `''`. To allow that, I added an `AuthorPatch` type (an author update where `birthYear` can be `null`) and used it in the API object, the update hook and the mock. The mock stores `null` as "not set".
- **Checking the range in the mock API.** It now returns 400 when a create or update sends a birth year that isn't a whole number from 1000 to 2100. Other mock validation errors return 400 the same way.

I also moved the long generated schema line onto several lines and put the error message in one constant.

**Tests:**
- `mocks/domains/authors.mock.spec.ts`: on create the year is stored as a number or left unset; 999, 2101, 1978.5 and the string `"1978"` get a 400 on both create and update; 1000 and 2100 are accepted; an update keeps the year when it isn't sent and clears it with `null`.
- `src/features/authors/presentation/author-birth-year.test.tsx`: the input is labelled optional and is a number input; out-of-range and fractional values show the error and don't submit, on both create and edit; creating with and without a year works; the detail page shows the year or `—`; setting and clearing it on the edit form both work.
