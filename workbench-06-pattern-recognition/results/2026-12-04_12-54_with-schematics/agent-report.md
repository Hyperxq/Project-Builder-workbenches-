Authors now have an optional Bio field (`bio`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests), and `builder validate` reported nothing. I didn't run the e2e suite (`pnpm test:e2e`).

I used the repo's `default:author-field` generator to make the code changes:
- **Validation:** a bio can be at most 500 characters, and a longer one shows `Must be at most 500 characters` under the input. Spaces at the start and end are removed before the length is checked.
- **Forms:** the create and edit forms have a `Bio` input marked optional, like Country. Leaving it empty saves the author without a bio.
- **Mock API:** create and update both store the bio with surrounding spaces trimmed, and an empty or spaces-only value is stored as not set.
- **Detail page:** the bio appears under the label `Bio`, with `—` when it isn't set.

I added the tests by hand:
- **`author-bio.test.tsx` (form and detail page):** a 501-character bio is rejected, exactly 500 is accepted, a new author's bio shows on the detail page, an author created without one shows `—`, and a bio can be set from the edit form.
- **`authors.mock.spec.ts` (mock API):** create and update store the bio trimmed, and an empty value is stored as not set.

Two limits, both shared with the existing optional fields:
- **The mock API doesn't enforce the 500-character limit.** Only the form checks it, so a longer bio sent straight to the API is saved.
- **Emptying the Bio input on the edit form won't remove a saved bio.** The form leaves the empty field out of the update, so the old value stays. Sending an empty bio to the API directly does clear it.
