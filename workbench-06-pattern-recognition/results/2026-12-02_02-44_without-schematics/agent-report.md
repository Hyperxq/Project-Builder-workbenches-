Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (78 tests in 12 files). I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists, and I didn't add an e2e test for the field.

**What changed**
- **Data rules** (`domain/author.ts`): `penName` is optional, and when set it is non-empty text with surrounding spaces trimmed.
- **Forms** (`author-form.tsx`): a `Pen name (optional)` input sits right after Country. Spaces are trimmed, and a blank input saves the author without a pen name.
- **Edit page** (`author-edit-page.tsx`): emptying the input sends `penName: ''`, so clearing the field on the edit form removes it on the server. This works the same way as Website and Bio. Without it, an update that leaves the field out keeps the old value.
- **Mock API** (`authors.mock.ts`): the pen name is stored on create and update, trimmed, and an empty value is stored as not set. An update that doesn't mention it keeps the stored value. A value that isn't text gets a 400.
- **Detail page**: shows a `Pen name` row after Country, with `—` when it isn't set.

**Tests added**
- `authors.mock.spec.ts`: three cases covering:
  - trimming on create, and treating a blank or missing value as not set
  - a 400 for non-text values on create and update
  - on update: setting it, keeping it when left out, and clearing it with spaces
- `author-pen-name.test.tsx` (new): six tests that drive the real app. They check the optional label, creating with a trimmed pen name, creating with a blank one, the `—` on the detail page, editing it, and clearing it on the edit form.

Two things I added beyond the spec: the 400 for non-text values, which matches how Bio is checked, and the clearing behaviour on the edit form described above. Country does not get cleared that way on edit. I also didn't give any seed authors a pen name, so every existing author shows `—` until one is entered.
