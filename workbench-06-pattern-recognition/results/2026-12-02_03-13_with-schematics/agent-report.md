Authors now have an optional Bio field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (52 tests). I didn't run the e2e suite (`pnpm test:e2e`), since you didn't ask for it.

I added the field with the project's `author-field` generator, which covered most of it:
- **Validation:** an optional `bio` with a 500-character limit and the message `Must be at most 500 characters`. Surrounding spaces don't count toward the limit.
- **Forms:** a `Bio (optional)` input on both create and edit, like Country. An empty input saves the author without a bio.
- **Mock API:** create and update store the bio with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page:** a `Bio` row that shows `—` when there's no bio.

**One addition beyond the generator:** at first the mock API accepted a 501-character bio, because it doesn't check fields against the app's validation rules. I added a check in `mocks/domains/authors.mock.ts`, like the one Birth year already has. Create and update now return a 400 error for a bio over 500 characters.

**New tests:**
- **Mock API:** trimming and empty-as-not-set on create and update, and the 500/501-character boundary on both.
- **Forms and detail page:** the optional label on both forms, the error for a too-long bio, creating with and without a bio, the `—` placeholder, and setting a bio from the edit form.

**Limitations:**
- **Plain one-line input:** the Bio uses the same single-line input as the other fields, not a multi-line text box. Say if you'd prefer a text box.
- **Can't clear from the edit form:** emptying the Bio and saving doesn't remove an existing bio, because the empty field isn't sent with the update. Website and Country already work this way. Sending an empty bio to the API directly does clear it.
