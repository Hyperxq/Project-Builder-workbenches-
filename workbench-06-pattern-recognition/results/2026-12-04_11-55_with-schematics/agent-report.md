Authors now have an optional **Bio** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests, including the new ones). I didn't run the e2e suite (`pnpm test:e2e`).

**How:** I used the project's `default:author-field` generator (`--key=bio --title=Bio`), which made the change across four files:
- **Validation** (`author.ts`): `bio` is optional, with a 500-character limit and the message `Must be at most 500 characters`.
- **Create and edit forms**: a `Bio (optional)` input. A blank or spaces-only value counts as empty, so the author saves without a bio. The error shows under the input.
- **Mock API**: on create and on update it trims surrounding spaces and stores an empty value as not set.
- **Detail page**: a `Bio` row, with `—` when there's no bio.

**One change to the generated code:** I made the form trim spaces before checking the length. Otherwise a 500-character bio with a trailing space would be rejected, even though the mock API trims it before storing.

**Tests:**
- New `author-bio.test.tsx` covers:
  - the optional label
  - 501 characters rejected on both forms
  - exactly 500 accepted
  - spaces trimmed and shown on the detail page
  - empty → `—`
  - setting the bio from the edit form
- `authors.mock.spec.ts` checks trimming and empty → not set on create, and set, trim and clear on update.

**Two gaps, both already true of Country and Website:**
- **Clearing a saved bio on the edit form doesn't remove it.** The form sends nothing for an empty field, and the API's update keeps the old value. The API itself does clear the bio when it receives an empty string. Fixing this would mean changing how the edit form sends empty optional fields.
- **The 500-character limit is only checked in the form.** The mock API doesn't reject longer bios.
