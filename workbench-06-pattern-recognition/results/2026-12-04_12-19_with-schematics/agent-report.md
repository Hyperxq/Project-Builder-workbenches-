Authors now have an optional **Bio** field (`bio`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (45 tests, including the new ones). I didn't run `pnpm test:e2e`, which AGENTS.md lists as a fourth gate, and I didn't add an e2e spec.

I generated the field with the project's `author-field` schematic, then checked what it wrote:
- **Validation:** a bio longer than 500 characters shows `Must be at most 500 characters` under the input and the form doesn't submit.
- **Forms:** the create and edit forms have a `Bio` input marked `(optional)`, like Country. Leaving it empty saves the author without a bio.
- **Mock API:** create and update both store the bio with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page:** there's a `Bio` row (after Birth year), showing `—` when no bio is set.

One thing the brief didn't cover: the mock API itself doesn't reject a bio over 500 characters. Only the form enforces the limit, which is how Website works too. If the API should also refuse long bios (as it does out-of-range birth years), that's a small addition.

**New tests:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): stores and trims the bio on create and update; an empty bio is stored as not set.
- **Forms** (`author-form.test.tsx`):
  - The Bio input is marked optional on both forms.
  - Both forms reject 501 characters, and create accepts exactly 500.
  - A bio set on create or edit appears trimmed on the detail page, and leaving it empty on create shows `—`.
