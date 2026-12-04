Authors now have an optional Bio field (`bio`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests). I didn't run the e2e suite (`pnpm test:e2e`), since you didn't ask for it.

**How it was built:** the project's `default:author-field` schematic covers exactly this job, so I ran it with key `bio`, label `Bio`, and a rule of at most 500 characters with the message `Must be at most 500 characters`. It changed four files, and I checked the result:
- **Rule:** `bio` is optional and limited to 500 characters (`src/features/authors/domain/author.ts`).
- **Forms:** the create and edit forms have a `Bio (optional)` input placed after Birth year, with the error shown under it. An empty input saves the author without a bio.
- **Mock API:** create and update trim surrounding spaces and store an empty value as not set.
- **Detail page:** shows a `Bio` row before Status, with `—` when it isn't set.

**Tests added:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): on create and on update, the bio is stored trimmed and an empty or blank value is stored as not set.
- **Forms and detail page** (`author-form.test.tsx`):
  - the input is labelled optional;
  - 501 characters shows the error and the form doesn't submit, while exactly 500 is accepted;
  - creating with a bio shows it on the detail page, and creating without one shows `—`;
  - a fixture author with no bio shows `—`;
  - a bio saved from the edit form appears on the detail page.

The 500-character limit is only enforced in the form. Like the other optional fields, the mock API doesn't check it, so a direct request with a longer bio is still saved. The request didn't ask for a server-side check; I can add one that rejects it with a 400 if you want.
