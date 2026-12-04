Authors now have an optional **Bio** field (`bio`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (47 tests), and `builder validate` found nothing to fix. I added a step to the Playwright test but didn't run `pnpm test:e2e`, since it wasn't one of the checks you asked for.

**Code:** I generated it with the project's `default:author-field` schematic and checked its preview against your spec before running it. It changed four files:
- **Rule:** a bio, when set, is at most 500 characters; a longer one shows `Must be at most 500 characters` under the input.
- **Forms:** the create and edit forms have a `Bio (optional)` input, like Country. An empty input saves the author without a bio.
- **Mock API:** create and update trim the bio and store an empty one as not set.
- **Detail page:** shows a `Bio` row, with `—` when it is not set.

One detail: the 500-character limit counts surrounding spaces, because the form checks the value before the mock API trims it. So 498 characters plus two spaces is rejected.

**Tests added:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): create stores a trimmed bio and treats a blank one as not set; update trims it and clears it when empty, without changing other fields.
- **Form** (`author-form.test.tsx`): the input is marked optional; 501 characters is rejected and 500 accepted; creating with and without a bio shows the right value or `—` on the detail page; editing the bio works.
- **Playwright** (`e2e/authors.spec.ts`): the existing edit test now also fills in a bio and checks it is shown.
