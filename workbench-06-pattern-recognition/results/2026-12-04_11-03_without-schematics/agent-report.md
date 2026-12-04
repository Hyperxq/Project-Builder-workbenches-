Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (67 tests). I didn't run `pnpm test:e2e`, and there are no new end-to-end tests for this field.

**What changed**
- **Data rule** (`domain/author.ts`): when a pen name is set, it must be non-empty text after trimming.
- **Forms** (`author-form.tsx`): a `Pen name (optional)` input after Country. The form trims the value, and an empty or all-spaces input saves the author without a pen name.
- **Edit page** (`author-edit-page.tsx`): if you clear the field, it sends `penName: ''` so the stored value is actually removed. Without this the update would keep the old value, the same problem Website and Bio already handle this way.
- **Mock API** (`authors.mock.ts`): stores the pen name on create and update, trimmed; an empty, all-spaces or `null` value is stored as not set. A value that isn't text gets a 400.
- **Detail page**: shows `Pen name`, or `—` when it isn't set.

**Tests added**
- Mock API: a trimmed value is stored on create; blank or missing means not set; non-text values get a 400; on update the value can be set, survives updates to other fields, and is cleared by a blank value or `null`.
- Forms: the input is marked optional; creating with a trimmed value shows it on the detail page; leaving it empty shows `—`; an author without one shows `—`; it can be set and then cleared from the edit form.

**Existing bug, not fixed**: clearing **Country** on the edit form doesn't remove it. The edit page doesn't send an empty value for Country the way it does for the other optional fields, so the old value stays. I left it alone because it's outside this change; the fix would be one line in `author-edit-page.tsx`.
