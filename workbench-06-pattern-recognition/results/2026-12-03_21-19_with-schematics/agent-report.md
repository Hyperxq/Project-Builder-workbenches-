Authors now have an optional Bio field (`bio`), and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (57 tests). I didn't run the e2e tests (`pnpm test:e2e`), which AGENTS.md also lists as a check.

I added the field with the project's `author-field` generator, which made these changes:
- **Rule:** a Bio that is set must be 500 characters or fewer; a longer one shows `Must be at most 500 characters` under the input. Spaces at the start and end are trimmed before the length is checked.
- **Forms:** the create and edit forms have a `Bio (optional)` input, like Country. Leaving it blank saves the author without a bio.
- **Mock API:** it stores the bio on create and on update, trims surrounding spaces, and treats an empty value as not set.
- **Detail page:** shows a `Bio` row, with `—` when there is none.

**Tests added:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): on create, the bio is stored trimmed, and a bio of only spaces is left unset. On update, a bio is set trimmed and then cleared by sending an empty value.
- **Forms and detail page** (`author-form.test.tsx`): the input is on both forms and marked optional; 501 characters is rejected and 500 accepted; an author is created with a bio and without one; `—` shows when there's no bio; and a bio saves from the edit form.

The mock API doesn't reject a bio over 500 characters itself; only the form blocks it. This matches how Website is handled, and the request didn't ask for it, but it's a small change if you want it.
