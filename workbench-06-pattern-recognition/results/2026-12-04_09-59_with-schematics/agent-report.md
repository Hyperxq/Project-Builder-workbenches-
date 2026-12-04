Authors now have an optional Bio field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (54 tests), and `builder validate` found nothing. I didn't run the e2e tests (`pnpm test:e2e`), which AGENTS.md lists as a fourth check.

I generated most of it with the project's `default:author-field` schematic (key `bio`, title `Bio`, schema `z.string().trim().max(500, 'Must be at most 500 characters')`). That covered:
- **Validation:** Bio is optional and at most 500 characters. Spaces at either end are removed before the length check, and a longer bio shows `Must be at most 500 characters` under the input.
- **Forms:** the create and edit forms have a `Bio (optional)` input. Leaving it empty saves the author without one.
- **Mock API:** create and update trim the value and store an empty one as not set.
- **Detail page:** a `Bio` row shows the bio, or `—` when there isn't one.

**Two things I added by hand:**
- **Clearing a bio on edit.** As generated, emptying the input on the edit page dropped the field from the update request, so the old bio stayed. The form now sends an empty value instead, as it already does for Website, so the bio is cleared.
- **A length check in the mock API.** It now rejects a bio over 500 characters with a 400 error on create and update, as it does for other invalid fields.

**Tests added:**
- **Mock API:** saving a trimmed bio on create, leaving it out when blank or missing, rejecting one over 500 characters, and setting, keeping and clearing it on update.
- **Forms and detail page:** the input is optional; the error appears at 501 characters and exactly 500 is accepted; creating with and without a bio; the `—` on the detail page; and setting then clearing it on edit.

Bio is a single-line input like the other fields, not a multi-line text area, because that is what the schematic produces. Say if you'd prefer a text area.
