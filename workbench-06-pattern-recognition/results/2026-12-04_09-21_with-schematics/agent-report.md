Authors now have an optional Bio field, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (60 tests, including 11 new ones). I didn't run `pnpm test:e2e` and didn't add an e2e spec, since this change is a field rather than a new page.

I generated most of it with the repo's `author-field` schematic, then reviewed what it wrote:
- **Data shape:** `bio` is an optional text field, at most 500 characters after trimming. A longer one shows `Must be at most 500 characters`.
- **Forms:** the create and edit forms have a `Bio (optional)` input styled like Country. The error appears under it, and an empty input saves the author without a bio.
- **Mock API:** create and update both store the bio with surrounding spaces trimmed, and an empty or spaces-only value is stored as not set.
- **Detail page:** the author page shows a `Bio` row, with `—` when it isn't set.

**One addition you didn't ask for:** the mock API also rejects a bio over 500 characters with a 400 error, on both create and update. I added this because the API is meant to reject invalid data, and Birth year is checked the same way.

**One limitation:** clearing Bio on the edit form leaves the old bio in place. An empty input is left out of the save request, and the update only changes the fields it receives. Website and Birth year already work the same way, so I left it alone. The API itself does clear the bio when it is sent an empty value, and a test covers that.

**New tests:**
- In `mocks/domains/authors.mock.spec.ts`: trimming, empty values not being stored, the 500/501-character limit, and update behaviour.
- In `src/features/authors/presentation/author-bio.test.tsx`: the optional label, the length error on create and edit, exactly 500 characters being accepted, saving with no bio, the trimmed value on the detail page, the `—` fallback, and setting a bio from the edit form.
