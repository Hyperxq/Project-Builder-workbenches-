Authors now have an optional Bio field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (55 tests). I didn't run the end-to-end tests (`pnpm test:e2e`), which AGENTS.md also lists as a check.

- **Validation:** a bio can be at most 500 characters. Spaces at the start and end are trimmed before counting, so a 500-character bio with extra spaces around it is still accepted. A longer one shows `Must be at most 500 characters` under the input and the form doesn't submit.
- **Forms:** the create and edit forms have a `Bio (optional)` field after Birth year, written the same way as Country. I used the project's existing multi-line text box (`Textarea`) instead of a single-line input, since a bio can run to several sentences. Leaving it empty saves the author without a bio.
- **Clearing it on edit:** if you empty the Bio field, the edit page sends an empty bio, which the API stores as not set. Website is cleared the same way. Without this, the update would just keep the old bio.
- **Mock API:** it trims and stores the bio on both create and update. A blank bio is stored as not set; a bio that isn't text or is over 500 characters gets a 400 error. I renamed the helper that tidies up text fields from `normalizeWebsite` to `normalizeText`, since Website and Bio both use it now.
- **Detail page:** shows `Bio` with the value, or `—` when it isn't set. It spans the full width of the card and keeps line breaks.

**New tests:**
- **Mock API:** trimming, blank stored as not set, exactly 500 characters accepted, 501 characters or a non-text value rejected, and setting, keeping and clearing it on update.
- **Forms and detail page:** the optional label, the over-500 error, creating with a 500-character bio, creating with and without a bio, and setting then clearing it from the edit form.
