Authors now have an optional Bio field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests). I didn't run `pnpm test:e2e`, the fourth check in AGENTS.md, and didn't add an e2e test.

I generated most of the change with the repo's `author-field` schematic, then reviewed what it wrote:
- **Validation:** `bio` is optional and at most 500 characters, with the error `Must be at most 500 characters`. Surrounding spaces are trimmed before the length check, so a 500-character bio with spaces around it is accepted.
- **Forms:** the create and edit forms have a `Bio (optional)` input under Birth year. Leaving it empty saves the author without a bio.
- **Mock API:** create and update both store the bio trimmed, and an empty or all-spaces value is stored as not set. An empty value on update clears an existing bio.
- **Detail page:** shows a `Bio` row, with `—` when it isn't set.

**One addition the schematic didn't make:** the mock API checks requests with its own code rather than the form's rules, so at first it accepted bios longer than 500 characters. I added a check to `validateUpsert` in `mocks/domains/authors.mock.ts`, so it now rejects them with a 400 on both create and update, the same way it already handles Birth year.

The bio input is a single-line text box, the same kind as Country. If you'd rather have a multi-line box for longer text, that's a small follow-up.

**Tests added:**
- **Mock API:** trimming and empty-as-not-set on create, setting and clearing on update, and a 500-character bio accepted while 501 gets a 400.
- **Forms and detail page:** the over-500 error, the optional label, creating with and without a bio, the `—` when it's not set, and editing a bio.
