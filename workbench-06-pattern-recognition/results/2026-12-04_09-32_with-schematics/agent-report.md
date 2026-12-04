Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (39 tests). I didn't run the end-to-end tests (`pnpm test:e2e`).

I generated most of it with the project's `author-field` schematic, which is built for adding an optional Author field, then made two changes by hand.

**What it does:**
- **Validation:** the value must be a whole number from 1000 to 2100. Anything else shows `Must be a year from 1000 to 2100` under the input and marks the input as invalid.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`. Leaving it empty saves the author without a birth year.
- **Mock API:** create and update both store the value as a number. A text value like `"1978"` is stored as `1978`, and an empty or `null` value clears it.
- **Detail page:** a `Birth year` row appears before Status and shows `—` when the value isn't set.

**My two changes to the generated code:**
- In the mock, a small `toNumber` helper so the value is always stored as a number even if the request sends it as text.
- In the schema, the error message is now defined once in `author.ts` instead of repeated, and the long schema line is split so it's readable.

**Tests added:**
- **Mock API** (`authors.mock.spec.ts`): storing on create, leaving it unset when omitted, converting text to a number, and on update: setting it, keeping it when another field changes, and clearing it with `null`.
- **Form** (`author-form.test.tsx`): it's an optional number input, 999, 2101 and 1950.5 are rejected, 1000 and 2100 are accepted, and the value or `—` shows on the detail page after create. Setting it from the edit form is also covered.

**Known limitation:** emptying the input on the edit form doesn't remove a saved birth year. The form sends nothing for an empty input, and the mock keeps the existing value when a field is missing. Website already behaves the same way. Only an API request with `null` clears it.
