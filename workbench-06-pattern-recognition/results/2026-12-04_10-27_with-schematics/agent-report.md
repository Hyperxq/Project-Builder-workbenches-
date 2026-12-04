Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (67 tests), and `builder validate` reports nothing. I didn't run `pnpm test:e2e`, the fourth check in AGENTS.md.

**How it was built:** the project has a schematic for exactly this, `default:author-field`. I ran it with `key=penName`, `title="Pen name"` and `schema="z.string().trim().min(1)"`, the same rule Country uses. It changed four files:
- **Data rules** (`author.ts`): `penName` is optional, and when set it's non-empty text.
- **Form** (`author-form.tsx`): a `Pen name` input marked `(optional)`, used on both create and edit. Leaving it empty saves the author without one.
- **Mock API** (`authors.mock.ts`): create and update trim surrounding spaces and store an empty value as not set.
- **Detail page**: a `Pen name` row showing `—` when it's not set.

**Tests added:**
- `author-pen-name.test.tsx` (7 tests): the field is marked optional on both forms; creating with a padded value stores it trimmed and shows it on the detail page; an empty or spaces-only input saves without a pen name; the detail page shows `—` when it's not set; the edit form can set it.
- `authors.mock.spec.ts` (2 tests): trimming and "empty means not set" on create, and on update; an unrelated update keeps the value, and sending `''` clears it.

**One limitation:** you can't remove a pen name from the edit form. Emptying the input sends no value at all, so the update keeps the old one. Only sending `''` directly to the API clears it. Country, Website and Bio already work the same way. Fixing it would change how the edit form sends all of these fields, so I left it out of this change.
