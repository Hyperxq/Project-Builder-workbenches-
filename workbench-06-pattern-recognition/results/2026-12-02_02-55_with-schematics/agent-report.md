I added the optional **Pen name** field (`penName`) to authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (59 tests, including the existing ones). I didn't run the e2e tests (`pnpm test:e2e`), since you didn't ask for them.

I used the project's `author-field` generator, which matched this kind of change exactly, then checked what it wrote:
- **Validation:** when set, the pen name must be non-empty text, checked after trimming spaces (`z.string().trim().min(1).optional()`). This matches how Country is checked.
- **Forms:** the create and edit forms have a `Pen name (optional)` input placed after Bio. Leaving it empty, or entering only spaces, saves the author without a pen name.
- **Mock API:** create and update trim surrounding spaces, and an empty value is stored as not set. On update, an empty value clears a pen name that was set before.
- **Detail page:** a `Pen name` row shows the value, or `—` when it isn't set.

**New tests:**
- In `mocks/domains/authors.mock.spec.ts`: create saves a trimmed value and treats blank as not set; update saves a trimmed value and clears it when given an empty value.
- A new file, `src/features/authors/presentation/author-pen-name.test.tsx`, drives the real app: the field is marked optional, creating with a pen name shows it trimmed on the detail page, creating with a blank one shows `—`, and setting it from the edit form works.
