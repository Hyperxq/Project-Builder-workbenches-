Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (51 tests, including the existing ones). I didn't run the end-to-end gate, `pnpm test:e2e`.

**What changed**
- **Validation:** the field is optional. When it's set, it must be a whole number from 1000 to 2100; anything else shows `Must be a year from 1000 to 2100` under the input.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`, placed after Website. Leaving it empty saves the author without a birth year.
- **Mock API:** create and update store the value as a number. Update keeps the stored year if the request doesn't mention it, and clears it if the request sends `birthYear: null`. Anything outside the rule above gets a 400, including the text `"1950"`.
- **Detail page:** shows `Birth year` after Website, with `—` when it isn't set.
- **Sample data:** Gabriel García Márquez (author 1) now has a birth year of 1927, so there's a set value to see and test.

**Decision for you:** clearing the year on the edit form has to send `null`, because the year can't be sent as an empty string the way Website is. So update requests now have their own type, `AuthorPatch`, which allows `birthYear: null`. This slightly widens the request format for updates; if you'd rather avoid that, the alternative is to accept that emptying the edit input can't clear a stored year.

**Tests added**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): storing on create, the 1000 and 2100 limits, 400 for 999, 2101, 1950.5, `"1950"` and `"abc"`, and update keeping or clearing the year.
- **UI** (new `author-birth-year.test.tsx`): the input is optional and a number input, the error shows on create and edit, creating with and without a year, editing and clearing it, and the detail page shows the year or `—`.
