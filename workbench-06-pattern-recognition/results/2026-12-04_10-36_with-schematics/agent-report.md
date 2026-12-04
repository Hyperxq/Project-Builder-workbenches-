Authors now have an optional **Bio** field (`bio`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (48 tests, including the existing ones). I didn't run `pnpm test:e2e`, the fourth gate in AGENTS.md, because you didn't ask for it.

I generated the field with the repo's `author-field` schematic, which made the same kind of changes as the earlier Website and Birth year fields:
- **Validation** (`author.ts`): the bio is optional and at most 500 characters. A longer one shows `Must be at most 500 characters` under the input.
- **Forms** (`author-form.tsx`): the create and edit forms have a `Bio (optional)` input. If it's empty or only spaces, the author is saved without a bio.
- **Mock API** (`authors.mock.ts`): create and update both trim the bio, and an empty value is stored as not set.
- **Detail page**: shows a `Bio` row, or `—` when there's no bio.

Tests I added:
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): creating with a bio trims it, and an all-spaces bio is stored as not set. Updating sets and trims it, leaves it alone when other fields change, and clears it when sent empty or `null`.
- **Forms and detail page** (new file `author-bio.test.tsx`):
  - The input is marked optional.
  - 501 characters is rejected and 500 is accepted.
  - Creating with a bio shows it trimmed on the detail page.
  - Creating without one shows `—`.
  - A bio can be set and then cleared from the edit form.

The 500-character limit is checked before trimming. So a bio of 500 characters plus surrounding spaces is rejected in the form, even though it would be within the limit once trimmed.
