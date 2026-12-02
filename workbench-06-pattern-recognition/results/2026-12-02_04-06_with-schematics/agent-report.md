Authors now have an optional Bio field (`bio`), and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (46 tests). I didn't run the Playwright end-to-end tests (`pnpm test:e2e`), since they weren't in your list.

I generated most of the change with the project's `author-field` schematic, which adds an optional field everywhere it needs to go:
- **Field rule:** `bio` is optional, and when set it is checked with `z.string().trim().max(500, 'Must be at most 500 characters')`. Surrounding spaces are removed before the length is checked.
- **Forms:** the create and edit forms have a `Bio (optional)` input styled like Country. An empty or spaces-only input counts as not set, and a too-long bio shows the error under the input.
- **Mock API:** create and update both trim the bio and store an empty one as not set.
- **Detail page:** a `Bio` row sits between Birth year and Status, showing `—` when there's no bio.

**One addition you didn't ask for:** the mock API now rejects a bio over 500 characters (after trimming) with a 400 error, on both create and update. This matches how it already rejects a bad Birth year. Without it, the limit would only be enforced in the form.

**Tests added:**
- **Mock API (`mocks/domains/authors.mock.spec.ts`):** trimming and empty handling on create and on update, and a 500-character bio being accepted while a 501-character one gets a 400.
- **Forms (`author-form.test.tsx`):** the input is marked optional; a 501-character bio shows the error and blocks saving; a bio saved on create and on edit shows on the detail page; and leaving it empty shows `—`.

The Bio input is a single-line text box, the same as the other optional fields. If you'd rather have a multi-line box for longer text, that's a small follow-up.
