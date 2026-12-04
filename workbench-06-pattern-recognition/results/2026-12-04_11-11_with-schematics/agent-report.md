Authors now have an optional **Bio** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (43 tests). I didn't run the Playwright e2e tests (`pnpm test:e2e`) or add one for this field.

I generated the field with the project's `author-field` schematic, which follows the same pattern as the earlier Website and Birth year fields:
- **Schema:** `bio` is an optional string, trimmed, at most 500 characters. A longer one shows `Must be at most 500 characters` under the input.
- **Create and edit forms:** a `Bio (optional)` input like Country. If it's left empty, the author is saved without a bio.
- **Mock API:** create and update both trim the bio and store an empty value as not set.
- **Detail page:** a `Bio` row, showing `—` when it isn't set.

New tests:
- **Mock API:** trimming on create, a blank bio stored as not set, and setting then clearing it on update.
- **Form and detail page:**
  - a 501-character bio shows the error and the form doesn't submit
  - creating with a bio shows it on the detail page
  - creating without one shows `—`
  - editing an existing author's bio works

**Decision for you:** the 500-character limit is only enforced by the form. The mock API doesn't validate optional fields (Website and Birth year aren't checked either), so it will accept a longer bio sent to it directly. I wrote a test expecting a 400 error, saw it fail, and removed it rather than add a check the brief didn't ask for. If you want the mock to reject long bios too, it's a one-line check in `validateUpsert` in `mocks/domains/authors.mock.ts`.

The input is single-line like the other fields. A textarea might suit text this long better, but I kept it consistent with the rest of the form.
