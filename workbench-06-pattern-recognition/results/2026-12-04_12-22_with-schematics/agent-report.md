Authors now have an optional **Pen name** field (`penName`), and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (55 tests). I didn't run the e2e tests, since you didn't ask for them.

I added the field with the project's `author-field` generator, then read through what it changed. It follows the same pattern as Country and Bio:

- **Schema** (`author.ts`): `penName` is a non-empty text, the same rule Country uses.
- **Forms** (`author-form.tsx`): the create and edit forms have a `Pen name` input marked "(optional)". If you leave it empty or type only spaces, the author is saved without it.
- **Mock API** (`authors.mock.ts`): create and update both store it with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page**: a `Pen name` row shows the value, or `—` when it is not set.

**New tests:**
- **Mock API**: on create it stores a trimmed value, and stores nothing when the value is blank or missing; on update it stores a trimmed value and clears it when sent `''`.
- **Forms**: the input is marked optional; creating with a pen name shows it trimmed on the detail page; creating with a blank one shows `—`; editing sets it and shows it on the detail page.

One limitation, shared with Country, Website and Bio: emptying the input on the edit form doesn't remove a pen name that is already saved. The empty input becomes "no value", so the update doesn't mention the field and the old value stays. Sending `''` straight to the API does clear it.
