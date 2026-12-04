Authors now have an optional Bio field (`bio`) on the create and edit forms, in the mock API and on the detail page. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (53 tests). I didn't run the Playwright tests (`pnpm test:e2e`).

I added the field with the repo's `author-field` generator, which covered the schema, both forms, the mock API's create and update, and the detail row. It gave me most of what you asked for:
- **Validation:** a bio over 500 characters shows `Must be at most 500 characters` under the input and the form doesn't submit.
- **Forms:** the input is labelled `Bio (optional)`, like Country, and an empty input saves the author without a bio.
- **Mock API:** it trims surrounding spaces and stores an empty value as not set, on both create and update.
- **Detail page:** a `Bio` row shows the text, or `—` when it isn't set.

I made two changes by hand:
- **Clearing on edit:** if you empty the Bio input on the edit form, the edit page now sends `''` for `bio`. Otherwise the mock API would ignore the missing value and keep the old bio. The Website field is handled the same way.
- **Server-side length check:** the mock API now rejects a bio over 500 characters with a 400 error. The form and the mock API count length slightly differently: the form counts surrounding spaces and the mock API trims them first. So a bio just under 500 characters with extra spaces around it would be blocked in the form but accepted by the API.

New tests:
- **`mocks/domains/authors.mock.spec.ts`:** trimming on create and update, empty means not set, a plain update leaves the bio alone, and the 500 limit (501 rejected, 500 accepted).
- **`src/features/authors/presentation/author-bio.test.tsx`:** the optional label, the error message, creating with and without a bio, the `—` on the detail page, and setting then clearing it from the edit form.
