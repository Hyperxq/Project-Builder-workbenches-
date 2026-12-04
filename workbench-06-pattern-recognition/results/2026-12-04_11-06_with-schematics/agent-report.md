Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (22 tests, 6 of them new). I didn't run or extend the Playwright e2e suite (`pnpm test:e2e`), which AGENTS.md lists as a fourth gate.

I used the project's `author-field` schematic, which adds an optional field to all four places at once. I checked what it wrote against your spec:

- **Validation:** `website` must be a valid URL, and an invalid one shows `Must be a valid URL` under the input.
- **Forms:** the create and edit forms have a `Website (optional)` input next to Country. An empty or all-spaces value saves the author without a website.
- **Mock API:** create and update both store it with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page:** a `Website` row sits after Country and shows `—` when there's no website.

**New tests:**
- **Mock API:** creating with `"  https://schweblin.ar  "` stores the trimmed URL, and a blank value stores nothing. Updating sets the trimmed URL without touching other fields, and updating with `""` clears it.
- **Forms and detail page:**
  - An invalid URL shows the error and the form stays on the page.
  - Creating with a website, then opening the author, shows the URL under `Website`.
  - An author without one shows `—`.
  - Adding a website from the edit form appears on the detail page.

Two behaviours worth knowing:
- In the form, a URL with spaces around it fails the URL check rather than being trimmed. Only the mock API trims.
- The mock API doesn't check that the website is a valid URL; it trims and stores whatever it's sent, just as it does for Country.
