All three gates pass: typecheck, lint, and 51 tests in 6 files. Lint had no warnings or errors. I didn't run the Playwright e2e suite (`pnpm test:e2e`).

Authors now have an optional `bio` field. It works the same way as the existing Website field:

- **Rule:** the bio is limited to 500 characters (`Must be at most 500 characters`), and an empty value counts as not set. I put this in the author schema in `domain/author.ts`, so the form and the mock API both use the same check.
- **Form:** the create and edit forms have a `Bio (optional)` input below Birth year. I made it a multi-line text box rather than a single-line input, since bios usually run longer. Spaces around the text are trimmed, and leaving it empty saves the author without a bio.
- **Edit page:** if you clear the bio and save, the edit page sends `bio: ''` so the API removes it. Otherwise the cleared field would be dropped from the request and the old bio would stay.
- **Mock API:** create and update trim the bio and store an empty one as not set. A bio over 500 characters is rejected with a 400 error. Updates that don't include `bio` leave it unchanged.
- **Detail page:** shows a `Bio` row spanning the full width, with `—` when there is no bio. Line breaks in the text are kept.
- **Sample data:** Margaret Atwood (author 6) now has a bio, so the detail page has a filled-in example.

**Tests added:**
- **Mock API:** trimming on create, empty treated as not set, 500 characters accepted and 501 rejected on create and update, and setting, keeping and clearing the bio on update.
- **Form and detail page:** the optional label, the error message when the bio is too long, creating with and without a bio, showing it on the detail page, and editing then clearing it.
- **E2E:** I added a bio step to the existing edit test, but I haven't run it.

The 500-character limit counts characters the way JavaScript does, so most emoji count as 2.
