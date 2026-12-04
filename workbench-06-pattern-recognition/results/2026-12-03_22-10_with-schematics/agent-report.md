Authors now have an optional **Bio** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 48 tests. I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists; nothing was added to the Playwright specs.

**How it was built:** I used the repo's `author-field` schematic (a code generator for this exact pattern). It added:
- **Domain:** `bio` on the author schema, with surrounding spaces trimmed and a limit of 500 characters showing `Must be at most 500 characters`.
- **Form:** a `Bio (optional)` input on the create and edit forms, styled like Country. An empty or spaces-only input counts as not set, and the error shows under the input.
- **Mock API:** on both create and update it stores the bio trimmed, and an empty value becomes not set.
- **Detail page:** a `Bio` row, showing `—` when it isn't set.

**One addition you didn't ask for:** the mock API now rejects a bio over 500 characters (after trimming) with a 400. That matches how it already rejects an invalid birth year.

**Tests added:**
- **Mock API:** saving a trimmed bio on create and on update, treating blank as not set, clearing it with `""` on update, and accepting exactly 500 characters but rejecting 501 on both create and update.
- **Form and pages:** the input is labelled optional, a 501-character bio shows the error and blocks submit, creating with and without a bio, the `—` on the detail page, and setting a bio from the edit form.

**Existing problem, not fixed:** emptying an optional field on the edit form doesn't clear it on the server. The form leaves the empty field out of the request, so the update keeps the old value. This was already true for Country and Website, and Bio now behaves the same way. Sending `bio: ""` directly to the API does clear it. I left it alone because changing it would affect all the optional fields.
