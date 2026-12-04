`birthYear` is added as an optional Birth year field on authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (39 tests). I didn't run the e2e tests (`pnpm test:e2e`), since you didn't ask for them.

**What's in place:**
- **Rule:** an empty value is fine. Anything else must be a whole number from 1000 to 2100, or `Must be a year from 1000 to 2100` shows under the input.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`, like Country. Leaving it empty saves the author without a birth year.
- **Detail page:** shows the year under `Birth year`, or `—` when it isn't set.
- **Mock API:** stores the year as a number on create and on update.

Most of this came from the project's existing `default:author-field` generator, which I checked with a preview before running.

**Changes I made by hand on top of that:**
- **Clearing the year on edit:** without a fix, emptying the field and saving would have kept the old year. Updates only change the fields they send, and an empty field isn't sent at all. Website handles this by sending an empty string, which doesn't work for a number field. Instead, the edit page now sends `null` when the field is empty, and the mock treats `null` as "not set". To allow that, I added an `AuthorPatch` type in the domain file and used it for the update call.
- **Checking the year in the mock API:** the generated code saved whatever value came in. The mock now rejects years outside 1000–2100 or not whole with a 400 error, on both create and update. It also converts the value to a number before saving it.

**Tests added:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): saving the year as a number, leaving it out, rejecting 999, 2101, 1950.5 and non-numbers, and setting then clearing it on update.
- **Forms and detail page** (new file `author-birth-year.test.tsx`): the optional number input, rejecting out-of-range and decimal values, accepting 1000 and 2100, the detail value or dash, and setting then clearing the year on the edit form.

The generator's description says it covers the mock API's create and update, but it misses both gaps above. Its owner may want to add them so the next number field gets them automatically.
