Authors now have an optional Bio field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (51 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md lists as a fourth gate.

The project's `default:author-field` generator did the code change, with key `bio`, label `Bio` and a limit of 500 characters. I read its planned changes before running it. It covered every part of the request:
- **Validation:** an optional `bio` on the author schema; anything over 500 characters shows `Must be at most 500 characters`.
- **Forms:** a `Bio (optional)` input on the create and edit forms, set up the same way as Country. An empty or spaces-only input saves the author without a bio.
- **Mock API:** on both create and update it trims surrounding spaces and treats an empty value as not set.
- **Detail page:** a `Bio` row that shows `—` when there's no bio.

Nothing had to be written by hand except the tests. `builder validate` reported no problems.

New tests:
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): create trims the bio and leaves out a blank one; update trims it, keeps the other fields, and clears it when sent an empty value.
- **Forms** (`author-form.test.tsx`):
  - the input is marked optional on both create and edit
  - 501 characters shows the error and the form doesn't submit, while exactly 500 is accepted
  - creating with a bio shows it on the detail page, and leaving it empty shows `—`
  - the edit form updates the bio
