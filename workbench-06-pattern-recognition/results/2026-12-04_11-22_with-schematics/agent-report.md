Authors now have an optional **Bio** field (`bio`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (45 tests). I didn't run the e2e tests (`pnpm test:e2e`).

**How it was built:** most of the code came from the project's existing `author-field` generator, which earlier sessions used for Website and Birth year. It made these changes, and I checked each one:
- **Data model:** `bio` is optional and allows at most 500 characters, with the message `Must be at most 500 characters`.
- **Create and edit forms:** a `Bio (optional)` input built the same way as Country. The error message appears under the input, and an empty or spaces-only value saves the author without a bio.
- **Mock API:** it stores `bio` on create and on update, trims surrounding spaces, and stores an empty value as not set.
- **Author detail page:** a `Bio` row that shows `—` when there is no bio.

**One thing I added by hand:** the generator doesn't add checks to the mock API, so at first the API accepted a 501-character bio. I added a check that rejects anything over 500 characters with a 400 error, the same way Birth year's range is checked. It measures the bio after trimming spaces, because that is what gets stored.

**New tests:**
- **Mock API** (`authors.mock.spec.ts`): on create, spaces are trimmed, empty means not set, 500 characters is accepted and 501 is rejected. On update, the bio is saved, kept when other fields change, rejected when too long, and cleared when empty.
- **Forms** (`author-form.test.tsx`): Bio is marked optional, too-long input is rejected on create and on edit, a bio saved from create or edit appears on the detail page, and an empty bio shows `—` on the detail page.
