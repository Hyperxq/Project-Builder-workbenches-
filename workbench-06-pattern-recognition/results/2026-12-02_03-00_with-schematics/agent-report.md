Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` pass (39 tests), and so do the 7 Playwright end-to-end tests.

**How it was built:** the project already has a reviewed schematic for adding an author field (`default:author-field`). I previewed its changes first, then ran it with a number input and this validation rule:
`z.number({ error: MSG }).int(MSG).min(1000, MSG).max(2100, MSG)`, where `MSG` is `Must be a year from 1000 to 2100`. The `{ error: MSG }` part makes sure a value that isn't a number also shows that message.

It changed four files:
- **Data model** (`author.ts`): `birthYear` is an optional field with the rule above.
- **Create and edit form** (`author-form.tsx`): a number input labelled `Birth year (optional)`, with the error shown under it. An empty input is saved as "not set"; anything else is converted to a number.
- **Mock API** (`authors.mock.ts`): stores `birthYear` on create and on update, as a number.
- **Detail page** (`author-detail-page.tsx`): a `Birth year` row that shows `—` when it isn't set.

**Tests added:**
- **Mock API:** the value is stored as a number on create and on update, and is unset when left out.
- **Form and detail page:**
  - 999, 2101 and 1950.5 are each rejected with the message and the form doesn't submit.
  - The input is a number input marked optional.
  - Creating an author with a birth year shows it on the detail page, and 2100 is accepted.
  - Leaving it empty shows `—` on the detail page.
  - Editing it works, and an out-of-range year is rejected on edit.
- **End-to-end:** the existing edit test now also fills in Birth year and checks it on the detail page.

**Limitations:**
- **Clearing a saved year doesn't work.** If you empty the field on the edit form, the old year is kept. The form leaves the empty field out of the request, so the mock API keeps what it had. Country and Website already behave this way when edited through the form.
- **The mock API doesn't check the range.** It accepts any `birthYear` sent to it directly; only the form enforces 1000–2100. That matches how the mock already treats the other optional fields.
