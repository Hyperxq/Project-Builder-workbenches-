Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (41 tests). I added a birth year to the e2e edit flow but didn't run `pnpm test:e2e`.

**What changed**
- **Validation:** the rule lives in `domain/author.ts`. The value must be a whole number from 1000 to 2100, and anything else shows `Must be a year from 1000 to 2100`.
- **Form:** `Birth year (optional)` is a number input placed after Website. An empty input counts as not set, so it saves the author without a year.
- **Detail page:** shows the year under `Birth year`, or `—` when it isn't set.
- **Mock API:** saves the year as a number on create and on update, and returns 400 for invalid values. A partial update that leaves out `birthYear` keeps the stored year.
- **Seed data:** Haruki Murakami (ID 5) now has birth year 1949, so the detail page has a real value to show.

**Things that behave in ways you might not expect**
- **Clearing on edit sends `null`.** When a field is `undefined`, it gets dropped from the update request, so the server would keep the old year. The edit page therefore sends `birthYear: null`, and the mock treats that as "remove the year". To allow this, I added an `AuthorPatch` type in the domain file that permits `null` for `birthYear`. The API's `update` method and `useUpdateAuthor` now use it.
- **The mock accepts the year as a string.** It turns `"1990"` into `1990` before saving, and treats `""` as not set.
- **Non-numeric text is ignored.** The browser reports non-numeric text in a number input as empty, so the author saves without a year instead of showing the error.

**Tests added**
- **Mock API:** saving on create (as a number or a numeric string), leaving it out, rejecting 999, 2101, 1990.5, `"abc"` and `true`, accepting the 1000 and 2100 boundaries, and setting, keeping and clearing it through updates.
- **Pages:** it's a number input marked optional, invalid values show the error, and you can create with or without a year. The tests also cover the detail page display and setting then clearing the year on the edit page.
