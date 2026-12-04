Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, including the new tests. I didn't run `pnpm test:e2e`.

I generated the field with the project's `author-field` schematic (with its number-input option) and then reviewed what it wrote:
- **Validation:** a set value must be a whole number from 1000 to 2100. A non-number, a decimal, or a year outside that range all show `Must be a year from 1000 to 2100` under the input. The message is defined once in the author schema.
- **Forms:** the create and edit forms have a number input labelled `Birth year (optional)`, after Website. Leaving it empty saves the author without it.
- **Mock API:** create and update store the value as a number.
- **Detail page:** shows a `Birth year` row, with `—` when it isn't set.

**Tests:**
- **Mock API** (`authors.mock.spec.ts`): two new cases check that it's stored as a number on create and on update, and left unset when omitted.
- **Form and detail page** (new `author-birth-year.test.tsx`): checks the number input and `(optional)` marker; the error for 999, 2101 and 1990.5; that 1000 and 2100 are accepted; creating with and without a year; the `—` on the detail page; and setting the year from the edit form.

**Two limitations:**
- **Clearing doesn't stick:** if you empty the Birth year input on the edit form and save, the old year stays. An empty input isn't sent at all, so the mock keeps the stored value. Website has the same problem when cleared from the form.
- **No server-side check:** the mock API stores whatever value it's sent without checking it. It's typed as a number, but the range is only enforced by the form. That matches how the other optional fields are handled.
