Authors now have an optional Bio field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (48 tests). I did not run `pnpm test:e2e`, the browser test step that AGENTS.md also lists, and I added no browser test for Bio.

The code comes from the workspace's `default:author-field` schematic, run with key `bio`, title `Bio`, and a rule that a set value is at most 500 characters. It changed four places:
- **Rules for the field** (`author.ts`): optional; when set, at most 500 characters or it shows `Must be at most 500 characters`.
- **Create and edit forms**: a `Bio (optional)` input under the existing fields, with the error shown under it. An empty or spaces-only input saves the author without a bio.
- **Mock API**: on create and on update it trims surrounding spaces and stores an empty value as not set.
- **Author detail page**: a `Bio` row that shows `—` when there is no bio.

The Bio input is a single-line text box like Country, not a multi-line one. Ask if you'd prefer a larger box for longer text.

I wrote the tests by hand, following the Birth year ones:
- **Mock API tests:** on create, the bio is trimmed, and a spaces-only or missing bio is stored as not set. On update, the bio is stored trimmed, the other fields are kept, and sending an empty value clears it.
- **Form tests:**
  - the input is labelled optional;
  - 501 characters shows the error and the form doesn't submit;
  - exactly 500 characters is accepted;
  - creating with a bio shows it trimmed on the detail page;
  - leaving it empty shows `—`;
  - the edit form saves a bio.
