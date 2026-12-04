Authors now have an optional Bio field (`bio`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (54 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**How it was built:** I generated it with the project's `default:author-field` schematic, which adds a field to every part of the Author feature. I gave it a rule capping the value at 500 characters with the message `Must be at most 500 characters`. It made these changes:
- **Data rule:** `bio` is optional and at most 500 characters.
- **Create and edit forms:** a `Bio (optional)` input like Country. An empty input saves the author without a bio, and a longer value shows the message under the input.
- **Mock API:** create and update trim surrounding spaces and store an empty value as not set.
- **Author detail page:** a `Bio` row that shows `—` when there's no bio.

**Two things I added by hand:**
- The 500-character limit is checked after trimming, so it applies to the value that actually gets stored.
- The mock API now returns 400 for a bio that isn't text or is longer than 500 characters. Without the first check, a number sent as `bio` would have crashed the request.

**Tests:**
- `mocks/domains/authors.mock.spec.ts`: storing, trimming and treating empty as not set on create and update, plus the 400 cases (exactly 500 characters is accepted).
- New `author-bio.test.tsx`: the optional label, the error message on both forms, creating with and without a bio, the `—` on the detail page, and setting a bio from the edit form.

**Already true before this change:** clearing an optional field on the edit form doesn't remove it. The emptied value is left out of the update request, so the old value stays. Country and Website already work this way, and Bio now does too. I left it alone because it's outside this task, but it may be worth fixing for all of them together.
