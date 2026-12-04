Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run the Playwright end-to-end tests (`pnpm test:e2e`) and didn't add an end-to-end test for the field.

I generated most of the code with the project's `author-field` schematic, then checked what it wrote:
- **Validation:** `website` is optional, and when set it must be a valid URL. An invalid one shows `Must be a valid URL` under the input.
- **Forms:** the create and edit forms have a `Website (optional)` input after Country. Leaving it empty saves the author without a website.
- **Mock API:** create and update both store the value with surrounding spaces trimmed, and store an empty value as not set.
- **Detail page:** a `Website` row after Country, showing `—` when there's no website.

**One change of my own:** the form now trims the value before checking it. Without that, typing `  https://x.com  ` would be rejected as an invalid URL before the mock API ever got the chance to trim it.

**Behaviours to be aware of:**
- The mock API doesn't check that the website is a valid URL. Only the form does, because the mock API's existing checks only cover the ID, name and email.
- The website shows as plain text on the detail page, not a clickable link.

**Tests added:**
- **Mock API tests** (`mocks/domains/authors.mock.spec.ts`): create trims the value and treats a blank one as not set; update sets it, keeps it when other fields are changed, and clears it when sent empty.
- **Form and page tests** (new file `src/features/authors/presentation/author-website.test.tsx`): the input is marked optional; an invalid URL shows the error and keeps you on the form; creating with a website (padded with spaces) shows the trimmed value on the detail page; creating without one shows `—`; setting it from the edit form shows it on the detail page.
