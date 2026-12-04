Authors now have an optional Bio field. `pnpm typecheck` and `pnpm lint` pass, and `pnpm test:run` passes all 53 tests, including the new ones. I didn't run the Playwright end-to-end tests (`pnpm test:e2e`).

I added the field with the repo's `author-field` schematic, which wrote the same pieces the Website and Birth year fields have:
- **Validation:** a bio over 500 characters shows `Must be at most 500 characters` under the input. Surrounding spaces are trimmed before the length is checked.
- **Forms:** the create and edit forms have a `Bio (optional)` input next to Country. Leaving it empty saves the author without a bio.
- **Mock API:** create and update store the bio trimmed, and an empty or blank value is stored as not set.
- **Detail page:** a `Bio` row sits before Status and shows `—` when there's no bio.

**Addition you didn't ask for:** the mock API also rejects a bio over 500 characters with a 400 error, the same way it rejects an invalid birth year. I added this in `mocks/domains/authors.mock.ts`.

**Tests:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): trimming, empty saved as not set, the 500/501 limit, an unrelated update leaving the bio unchanged, and clearing it with an empty value.
- **Forms and detail page** (new file `src/features/authors/presentation/author-bio.test.tsx`): the optional label, the error over 500 characters, exactly 500 accepted, creating with and without a bio, and setting one from the edit form.

The bio input is a single-line text box, like the other optional fields. If you'd rather have a multi-line text area for something up to 500 characters, that's a small follow-up change.
