Authors now have an optional **Bio** field, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests). I didn't run the e2e tests (`pnpm test:e2e`).

I added it with the project's `author-field` generator, the same one used for Website and Birth year:
- **Validation:** a bio longer than 500 characters shows `Must be at most 500 characters` under the input, and the form doesn't submit. Surrounding spaces are trimmed before the length is checked.
- **Forms:** the create and edit forms have a `Bio (optional)` input under Birth year. Leaving it empty saves the author without a bio.
- **Mock API:** create and update store the bio with surrounding spaces trimmed. An empty or spaces-only value is stored as not set, and on update that clears an existing bio.
- **Detail page:** a `Bio` row comes before Status and shows `—` when there's no bio.

**Tests:**
- In `mocks/domains/authors.mock.spec.ts`, two tests cover trimming and the empty-value handling on create and on update.
- The new `src/features/authors/presentation/author-bio.test.tsx` checks that the input is marked optional and that a 501-character bio is rejected. It also covers creating with a bio, creating without one (`—`) and setting one from the edit form.

The 500-character limit only applies in the form: the mock API accepts a longer bio sent directly to it. The mock doesn't check Website or Birth year values either, so I followed that pattern. If you want the mock to return a 400 for a bio over 500 characters, it's a few lines.

The bio input is a single-line box like the other fields. A multi-line text area might suit 500 characters better, but I kept the existing style.
