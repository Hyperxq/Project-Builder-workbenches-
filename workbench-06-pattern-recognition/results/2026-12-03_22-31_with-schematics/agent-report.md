Authors now have an optional Website field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (25 tests). I didn't run or change the Playwright e2e tests.

**How it was built:** most of the code came from the project's reviewed `default:author-field` generator, run with key `website`, label `Website` and the rule `z.url('Must be a valid URL')`. I checked its preview before running it. It changed four files:
- **Validation:** if the field is set, it must be a valid URL; otherwise `Must be a valid URL` appears under the input.
- **Forms:** the create and edit forms have a `Website (optional)` input next to Country. Leaving it empty saves the author without a website.
- **Mock API:** create and update store the value with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page:** shows a `Website` row, with `—` when it's not set.

**Bug fixed by hand:** clearing an existing website on the edit form didn't remove it. The emptied field was left out of the update request, so the mock API kept the old value. The edit page now sends a cleared website as an empty value, which the mock API stores as not set. The fix is in `author-edit-page.tsx`, and a test checks it.

**Same problem on Country:** clearing Country on the edit form also keeps the old value. I left it alone because it was outside this change, but the same one-line fix would work if you want it.

**Tests added:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): trimming on create, blank values stored as not set, setting the website on update, and clearing it with an empty value.
- **App screens** (new `src/features/authors/presentation/author-website.test.tsx`): the input is marked optional, an invalid URL shows the error and blocks submit, creating with and without a website, the detail page shows the value or `—`, and setting and clearing it from the edit form.
