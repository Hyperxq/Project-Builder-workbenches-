Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (24 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

**What changed:** I used the project's `author-field` schematic (`--key=website --title=Website --schema=z.url('Must be a valid URL')`). It added the field in four places, and I checked each against your spec:
- **Rules:** `website` is optional, and an invalid value shows `Must be a valid URL`.
- **Form:** a `Website (optional)` input next to Country. An empty input saves the author without a website.
- **Mock API:** create and update both store it with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page:** a `Website` row that shows `—` when it isn't set.

**One fix beyond the schematic:** on the edit form, clearing the website and saving didn't remove it. An emptied input is sent as "no value", which gets left out of the request, and the update merges into the existing author, so the old website stayed. The edit page now sends an empty string in that case, which the mock API stores as not set. I checked that the new edit test fails without this fix. Country has the same problem (you can't clear it on edit); I left it alone since it's outside this change.

**Tests added:**
- `mocks/domains/authors.mock.spec.ts`: the API trims the website on create and update, stores an empty value as not set, keeps the website when an update doesn't mention it, and clears it when an update sends an empty value.
- `src/features/authors/presentation/author-website.test.tsx` (new): the input is marked optional, an invalid URL shows the error and blocks submit, create works with and without a website, the detail page shows the value or `—`, and the website can be set and then cleared from the edit form.
