Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (38 tests). I didn't run `pnpm test:e2e` and didn't add an e2e check for the field.

- **Validation:** the rule is in the author schema in `domain/author.ts`. It accepts a whole number from 1000 to 2100. Anything else, including decimals and non-numbers, shows `Must be a year from 1000 to 2100` under the input and marks the input as invalid.
- **Forms:** the create and edit forms have a `Birth year (optional)` number input after Website. An empty input means "not set", so the author saves without it.
- **Mock API:** create and update both validate it with the same schema rule and return 400 if it fails. It is always stored as a number. Two things you didn't ask for: the mock also accepts a numeric string like `"1950"` and stores it as `1950`, and `null` or an empty value means "not set".
- **Clearing it on edit:** an update only changes the fields it sends, and an empty value would otherwise be left out of the request. So the edit page sends `birthYear: null` when the input is empty, which removes the stored year. Website already works this way with `''`. To allow this, I added an `AuthorPatch` type for update requests, used by `authorsApi.update` and `useUpdateAuthor`.
- **Detail page:** shows `Birth year` with the value, or `—` when it isn't set.

**Tests added:**
- **Mock API** (`authors.mock.spec.ts`): storing it on create, including a numeric string and the 1000 boundary; 400 for 999, 2101, 1950.5 and `'abc'`; and on update, setting it, keeping it when other fields change, rejecting an invalid year, and clearing it with `null`.
- **Forms and pages** (`author-form.test.tsx`): the input is a number input marked optional; out-of-range and decimal values show the error and stop the submit; creating with and without a year; `—` on the detail page; and setting then clearing it from the edit form.
