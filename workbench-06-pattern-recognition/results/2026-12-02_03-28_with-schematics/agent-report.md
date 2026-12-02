Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass: 51 tests in 8 files, including 5 new ones. I didn't run the e2e suite (`pnpm test:e2e`).

**How it was built:** the workspace has a reviewed schematic for this, `default:author-field`. I previewed it with a dry run, checked the output, then ran it with `key=penName`, `title="Pen name"`, `schema="z.string().trim().min(1)"`. That is the same rule Country uses, so a set value must be non-empty text. It changed four files:
- **Schema** (`author.ts`): `penName` is optional and must be non-empty text when set.
- **Form** (`author-form.tsx`): there's a `Pen name (optional)` input on both create and edit, like Country. An empty or spaces-only input saves the author without a pen name.
- **Mock API** (`authors.mock.ts`): create and update both store `penName.trim() || undefined`. The mock's own validation doesn't reject blank text, so an empty or spaces-only value is saved as not set rather than refused.
- **Detail page:** there's a `Pen name` row before Status, showing `—` when it isn't set.

**Tests I added:**
- **Mock API** (`authors.mock.spec.ts`): on create, the value is trimmed and a spaces-only value isn't stored at all. On update, the value is trimmed, kept when a later edit changes other fields, and cleared when sent as `''`.
- **Form** (`author-form.test.tsx`): creating with a pen name shows it trimmed on the detail page, and the label is marked optional. Creating with only spaces shows `—`. Editing an existing author saves a pen name and shows it.
