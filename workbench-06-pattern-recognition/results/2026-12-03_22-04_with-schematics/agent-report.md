Authors now have an optional Website field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (22 tests). I didn't run `pnpm test:e2e`.

I added it with the project's `author-field` schematic, using `z.url('Must be a valid URL')` as the rule.

- **Rule:** `website` is optional, and when it's set it must be a valid URL.
- **Forms:** the create and edit forms have a `Website (optional)` input after Country. An invalid value shows `Must be a valid URL` under the input. An empty or whitespace-only input counts as not set.
- **Mock API:** create and update both store the website with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page:** shows a `Website` row, with `—` when it isn't set.

**New tests:**
- *Mock API:* create trims the value and stores a blank one as not set; update trims the value, keeps it on the next lookup, and clears it when sent `''`.
- *Forms and detail page:* an invalid URL shows the error and keeps you on the create page; creating an author with a website shows it on their detail page; an author without one shows `—`; adding a website on the edit form saves it.

**One gap:** on the edit form, emptying a website that was already set doesn't remove it. The form turns the empty input into "not set", which leaves the field out of the update request, so the mock API keeps the old value. Country already behaves the same way, so I left it alone. Fixing it means having the form send an empty value, which the mock API already treats as not set. That would change Country's behaviour too, so it's your call.
