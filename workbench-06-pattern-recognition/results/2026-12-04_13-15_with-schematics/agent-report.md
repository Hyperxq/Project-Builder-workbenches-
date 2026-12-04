Authors now have an optional **Birth year** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (40 tests). I didn't run `pnpm test:e2e`, the fourth gate in AGENTS.md.

**How it was built:** most of the work came from the project's `default:author-field` schematic, run with a number-input option. It added the field to the author schema, the create and edit forms, the mock API's create and update, and the detail page. I then made two changes by hand:
- **Validation:** any value that isn't a whole number from 1000 to 2100 shows `Must be a year from 1000 to 2100` under the input. I moved that message into one shared constant so the rule is easy to read.
- **Mock API:** I added a small helper so the value is always stored as a number. A numeric string like `"1978"` is saved as `1978`, and empty or `null` saves the author without a birth year.

**Tests added:**
- **Mock API:** saving with and without a year, a numeric string being stored as a number, setting the year on update, keeping it when a different field changes, and clearing it with `null`.
- **Forms and detail page:** it's an optional number input; `999`, `2101` and `1978.5` are rejected with the message; `1000` and `2100` are accepted; the year shows on the detail page, with `—` when it isn't set; and it can be set from the edit form.

**One behaviour to know about:** emptying the input on the edit form doesn't remove a year that was already saved. The form drops empty values before sending, and the update keeps whatever it isn't sent. The Website field already works the same way, so I left it alone. If clearing should work from the form, that would be a small separate change.
