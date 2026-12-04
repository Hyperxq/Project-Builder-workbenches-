Authors now have an optional **Pen name** field (`penName`), and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (68 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**How it was built:** the repo's `author-field` generator did the code changes in one run, using the schema `z.string().trim().min(1)`. I checked what it wrote and changed nothing:
- **Entity definition:** `penName` is optional and, when set, must be non-empty text.
- **Forms:** the create and edit forms have a `Pen name (optional)` input next to the other optional fields. Leaving it empty or typing only spaces saves the author without a pen name.
- **Mock API:** create and update both trim surrounding spaces and store an empty value as not set.
- **Detail page:** a `Pen name` row shows the value, or `—` when it isn't set.

**Tests added:**
- `mocks/domains/authors.mock.spec.ts`: the pen name is trimmed and stored on create, and an all-spaces value is left unset. On update it is stored trimmed, and sending `''` clears it.
- `author-form.test.tsx`: the input shows as optional on the create form and appears on the edit form. Creating with a pen name that has surrounding spaces shows it trimmed on the detail page, and creating with spaces only shows `—`. A seeded author without one shows `—`, and saving one from the edit form works.

**One behaviour to know:** clearing the input on the edit form doesn't remove a pen name that's already saved. The form leaves an empty field out of the request, and the update only changes fields it receives, so the old value stays. Country, Website and Bio behave the same way. Only an update that explicitly sends `penName: ''` clears it.
