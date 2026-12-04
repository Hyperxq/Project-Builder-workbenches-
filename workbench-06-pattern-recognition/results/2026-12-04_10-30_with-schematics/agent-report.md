Authors now have an optional Website field, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run the Playwright e2e tests, since you didn't ask for them.

Most of the change came from the repo's `author-field` generator (`builder execute default:author-field --key=website --title=Website --schema="z.url('Must be a valid URL')"`). I checked what it wrote:
- **Validation:** `website` must be a valid URL when set; otherwise the form shows `Must be a valid URL` under the input.
- **Forms:** the create and edit forms have a `Website (optional)` input after Country. Leaving it empty saves the author without a website.
- **Mock API:** it stores the website on create and on update, trims surrounding spaces, and stores an empty value as not set.
- **Detail page:** a `Website` row, showing `—` when not set.

**One fix beyond what you asked for.** Clearing the website in the edit form and saving kept the old value. The cleared value is `undefined`, the request leaves that field out entirely, and the update keeps whatever was already stored. I wrote a failing test for it, then fixed it in `authors.api.ts`: on update, cleared fields are now sent as `null`, which the mock stores as not set. This also fixes the same existing bug for Country, which couldn't be cleared from the edit form either.

**Tests added:**
- `mocks/domains/authors.mock.spec.ts`: the website is stored trimmed on create, and a blank one is stored as not set. On update it is trimmed, kept when another field changes, and cleared by `''` or `null`.
- `src/features/authors/presentation/author-website.test.tsx` (new): the input is marked optional, an invalid URL shows the error and blocks submit, a new author's website appears on the detail page, an unset one shows `—`, and setting then clearing it through the edit form works.

The mock API still accepts a badly formed website if one is sent to it directly, just as it accepts any Country. Only the form checks the URL.
