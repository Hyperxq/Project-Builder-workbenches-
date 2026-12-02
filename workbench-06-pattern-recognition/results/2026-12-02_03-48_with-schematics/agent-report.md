Authors now have an optional **Pen name** field (`penName`), and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (61 tests). I didn't run the Playwright e2e tests, which AGENTS.md lists as a fourth check.

I added the field with the project's existing `author-field` generator, giving it the same rule Country uses (`z.string().trim().min(1).optional()`). I previewed what it would write before running it, and the output follows the same pattern as the earlier Website and Bio fields. It changed four files:
- **Schema** (`author.ts`): `penName` is optional; when set it must be non-empty text.
- **Create and edit forms:** a `Pen name (optional)` input like Country. An empty or all-spaces value is saved without a pen name.
- **Mock API:** saves `penName` on create and on update, trims surrounding spaces, and stores an empty value as not set.
- **Author detail page:** a `Pen name` row that shows `—` when it isn't set.

New tests:
- **Mock API** (`authors.mock.spec.ts`): on create, the value is trimmed and a blank one is left out. On update, the value is trimmed, the other fields are kept, an update that doesn't send it leaves it alone, and sending `''` clears it.
- **Forms** (`author-form.test.tsx`): the optional input is on both forms. Creating with a padded pen name shows it trimmed on the detail page, leaving it blank shows `—`, and the edit form updates it.
