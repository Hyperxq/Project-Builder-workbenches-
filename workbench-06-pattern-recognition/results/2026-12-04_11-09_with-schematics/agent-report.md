Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (35 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

I used the repo's `default:author-field` schematic in number mode, which changed four files in the same way the earlier Website field was added:

- **Schema** (`author.ts`): a whole number from 1000 to 2100. Any other value shows `Must be a year from 1000 to 2100`, including decimals and a value the browser can't read as a number. I reformatted the generated one-line rule and put the message in a single constant.
- **Forms**: a number input labelled `Birth year (optional)`, placed after Website. Leaving it empty saves the author without it.
- **Mock API**: stores the number on create and on update.
- **Detail page**: a `Birth year` row before Status, showing `—` when it isn't set.

**Tests added:**
- **Mock API spec:** create stores `1978` as a number; create without the field leaves it out; update stores the year and keeps the other fields.
- **Form tests:**
  - 999, 2101 and 1950.5 each show the error and stay on the form.
  - Creating with a year shows it on the detail page.
  - Creating without a year shows `—`.
  - Editing an existing author sets the year.

**Two limitations:**
- **The mock API doesn't check the year.** It stores whatever value it's sent, so the 1000–2100 rule is only enforced by the form.
- **Clearing a saved year in the edit form doesn't remove it.** An empty input sends nothing, and the update keeps the old value. Country and Website already behave this way. I left it alone because changing it would mean changing how all optional fields are updated.
