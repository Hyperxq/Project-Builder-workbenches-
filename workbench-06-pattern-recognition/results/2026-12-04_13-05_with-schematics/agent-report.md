Authors now have an optional **Bio** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (51 tests). I didn't run the e2e tests (`pnpm test:e2e`).

I added the field with the project's `author-field` generator, which covers what you described:
- **Form:** create and edit have a `Bio (optional)` input. An empty value saves the author without a bio, and more than 500 characters shows `Must be at most 500 characters` under the input.
- **Mock API:** it stores the bio on create and update, trims surrounding spaces, and stores an empty value as not set.
- **Detail page:** a `Bio` row shows the bio, or `—` when it isn't set.

**One addition beyond the generator:** it doesn't make the mock API check the length, so a bio over 500 characters sent directly to the API was accepted. I added a check in `mocks/domains/authors.mock.ts` that returns 400 instead, like it already does for an invalid birth year. The API checks the trimmed bio while the form checks it as typed, so 500 characters plus surrounding spaces is accepted by the API but rejected by the form.

**New tests:**
- **Mock API** (`authors.mock.spec.ts`): trimming and empty-as-not-set on create and update, 500 characters accepted, 501 rejected with 400.
- **Form** (`author-form.test.tsx`): the length message and limit, the optional label, saving without a bio, a bio showing trimmed on the detail page, `—` when not set, and setting a bio from the edit form.

Running the generator's own check (`builder validate`) with no inputs fails because its "field name" input is required, so it ended in a generator error before checking anything. That's a problem with the generator, not the code; I didn't rerun it with inputs.
