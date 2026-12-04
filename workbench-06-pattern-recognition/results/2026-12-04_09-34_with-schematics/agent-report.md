Authors now have an optional Bio field (`bio`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

I added it with the repo's `author-field` schematic, which made these changes:
- **Domain:** `bio` accepts text of at most 500 characters and shows `Must be at most 500 characters` otherwise. Surrounding spaces are trimmed before the length check, so a 500-character bio with extra spaces around it still passes.
- **Form:** there's a `Bio (optional)` input on create and edit, built like Country. Leaving it empty (or only spaces) saves the author without a bio.
- **Mock API:** create and update both store it with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page:** it shows a `Bio` row before Status, with `—` when there's no bio.

The input is a single-line field like the others, not a multi-line text area. Say if you'd prefer a text area for longer bios.

**New tests:**
- `mocks/domains/authors.mock.spec.ts`: the mock API trims and stores the bio on create and on update, an empty one is stored as not set, and it's kept when other fields change.
- `author-form.test.tsx`:
  - the input is labelled optional
  - 501 characters shows the error and the form isn't submitted, while exactly 500 is accepted
  - a bio set on create appears on the detail page, and leaving it empty shows `—`
  - a bio can be set from the edit form
