Authors now have an optional Bio field (`bio`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (59 tests). I didn't run the e2e tests (`pnpm test:e2e`), and there's no e2e test for Bio.

I used the project's `default:author-field` generator with key `bio`, label `Bio` and a 500-character limit. It added:
- the field to the author definition, with the `Must be at most 500 characters` message;
- the `Bio (optional)` input on the create and edit forms, where an empty input means not set;
- trimming on create and update in the mock API, storing an empty value as not set;
- the `Bio` row on the detail page, showing `—` when not set.

It missed two things, which I fixed by hand:
1. **Clearing Bio on the edit form had no effect.** Saving sends only the changed fields, so an emptied Bio was left out and the old value stayed. The edit page now sends an empty Bio as `''`, which the mock stores as not set — the same fix the Website field already has.
2. **The mock API didn't enforce the 500-character limit.** It checks each field by hand rather than with the shared rules, so a longer Bio would have been saved. It now rejects one with a 400 error. The length is counted after trimming, so surrounding spaces don't count towards the 500.

Since the generator will miss both again for the next field, its owner may want to update it.

**Tests added:**
- `mocks/domains/authors.mock.spec.ts`: Bio is trimmed on create, blank is stored as not set, over 500 characters is rejected, and an update sets or clears it.
- `src/features/authors/presentation/author-bio.test.tsx`: the input is marked optional, an over-long Bio shows the error and blocks submit, create works with and without a Bio, the detail page shows `—`, and the edit form can set and clear it.
