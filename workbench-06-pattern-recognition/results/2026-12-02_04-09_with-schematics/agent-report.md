I added the optional `penName` field to authors, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (56 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a project check.

**What I built:** I used the project's `author-field` generator, as was done for Website, Birth year and Bio. It made these changes:
- **Rule:** `penName` must be non-empty text after trimming spaces, using the same rule as Country.
- **Forms:** the create and edit forms have a `Pen name (optional)` input. If you leave it empty or type only spaces, the author is saved without it.
- **Mock API:** create and update store the value trimmed, and an empty value is stored as not set.
- **Detail page:** a `Pen name` row shows the value, or `—` when it isn't set. It sits just before Status.

**One thing I added that you didn't ask for:** the mock API now returns a 400 error if `penName` isn't text (a number, for example). Without that check, such a request would crash the handler when it tries to trim the value.

**Tests added:**
- **Mock API:** create stores the trimmed value; an all-spaces value is stored as not set; update stores the trimmed value and clears it when empty; a non-text value gets a 400.
- **Forms:** the input is shown and marked optional; creating with a pen name shows it trimmed on the detail page; creating with spaces only shows `—`; editing saves it and shows it on the detail page.
