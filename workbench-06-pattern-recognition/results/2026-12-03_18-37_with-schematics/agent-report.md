Authors now have an optional Bio field (`bio`), and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (46 tests). I didn't run the e2e suite.

**How it was built:** the repo's `default:author-field` schematic covered most of the work. I previewed what it would change, then ran it with `key=bio`, `title=Bio`, and a schema of `z.string().max(500, 'Must be at most 500 characters')`. It changed:
- **The author schema:** `bio` is optional, with the 500-character limit and that error message.
- **The create and edit form:** a `Bio (optional)` input like Country. An empty or blank input is saved without a bio, and an over-long one shows the error under the input.
- **The mock API:** on create and on update, it trims the bio and stores an empty value as not set.
- **The detail page:** a `Bio` row that shows `—` when there's no bio.

**One fix the schematic missed:** at first the mock API accepted bios over 500 characters, because it checks requests with its own hand-written rules rather than the schema. I added a check to `mocks/domains/authors.mock.ts`, so a bio over 500 characters after trimming now gets a 400 error on create and on update.

**Tests added (the schematic doesn't write any):**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`):
  - On create: the bio is trimmed, a blank one is stored as not set, 501 characters is rejected (400) and exactly 500 is accepted.
  - On update: the bio is trimmed, it survives an unrelated update, 501 characters is rejected (400) and an empty value clears it.
- **Form** (`author-form.test.tsx`):
  - The input is marked optional.
  - A 501-character bio shows the error and the form isn't submitted.
  - Creating with a bio shows it on the detail page.
  - Leaving it empty shows `—`.
  - Editing an existing author can add a bio.
