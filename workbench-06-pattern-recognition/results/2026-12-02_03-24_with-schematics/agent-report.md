Authors now have an optional **Bio** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (43 tests). I did not run the e2e tests (`pnpm test:e2e`), which `AGENTS.md` also lists as a gate.

**How it was built:** most of it came from the project's `default:author-field` generator. I previewed it with `key=bio`, `title=Bio` and a rule capping a set bio at 500 characters with the message `Must be at most 500 characters`, then ran it. It made four changes:
- **Data rule:** `bio` is optional and at most 500 characters.
- **Forms:** the create and edit forms have a `Bio (optional)` input that shows the error under it. An empty input saves the author without a bio.
- **Mock API:** create and update trim surrounding spaces and store an empty value as not set.
- **Detail page:** shows a `Bio` row, with `—` when it isn't set.

**What I added by hand:** the generator doesn't add any length check to the mock API. My first test run caught this when a 501-character bio was accepted. I added the check in `mocks/domains/authors.mock.ts`: create and update now reject a bio over 500 characters with a 400 error. It counts length after trimming, since that's the value that gets stored. The earlier Birth year change had the same gap, so the generator could be extended to cover it.

**Tests added:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`):
  - Create trims the bio and stores a blank one as not set.
  - Update trims it, keeps it when other fields change, and clears it when empty.
  - 500 characters is accepted; 501 is rejected on both create and update.
- **Forms** (`author-form.test.tsx`):
  - A long bio shows the error and the page stays on the form.
  - Creating with a bio shows it on the detail page, and creating without one shows `—`.
  - Saving a bio from the edit form shows it on the detail page.
