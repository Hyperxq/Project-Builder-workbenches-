Authors now have an optional Website field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (24 tests, 8 of them new). I didn't run the e2e suite (`pnpm test:e2e`), and I didn't add an e2e test for the field.

**How it was built:** the repo's `default:author-field` generator covers this request exactly. I previewed its changes first, then ran it with `key=website`, `title=Website` and `schema=z.url('Must be a valid URL')`. It changed four files:
- **Validation rule:** an optional URL that shows `Must be a valid URL` when invalid.
- **Create/edit form:** a `Website (optional)` input like Country. An empty input counts as not set.
- **Mock API:** on create and update it trims spaces and stores an empty value as not set.
- **Detail page:** a `Website` row that shows `—` when there's no value.

**One fix on top of the generated code:** clearing Website on the edit form didn't work. The empty field was left out of the update request entirely, so the mock kept the old value. A test confirmed the bug. Now the form sends an empty website as `''`, and the mock saves that as not set. The fix is in `author-form.tsx`. Country has the same bug, and I left it alone because it's outside this change.

**Tests added:**
- **Form and pages** (`author-form.test.tsx`): an invalid URL shows the error and blocks saving; the input is labelled as optional; creating with and without a website, with the detail page showing the value or `—`; setting a website on edit and then clearing it.
- **Mock API** (`authors.mock.spec.ts`): create trims spaces and saves blank as not set; update can set the website, leaves it unchanged when other fields change, and clears it.

**Behaviour to know about:** URLs are only checked in the form. The mock API doesn't reject a bad URL; the existing mock doesn't check Country's format either. If you want it to return a 400 for an invalid URL, that's a small addition.
