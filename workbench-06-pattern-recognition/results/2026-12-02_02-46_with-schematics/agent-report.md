Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run the Playwright end-to-end tests (`pnpm test:e2e`) and didn't add an end-to-end test for the field.

I generated the code with the repo's `default:author-field` schematic and checked what it wrote:
- **Data model** (`author.ts`): `website` is optional, and a value that isn't a valid URL is rejected with `Must be a valid URL`.
- **Create and edit forms** (`author-form.tsx`): there's a `Website (optional)` input next to Country. An empty or all-spaces value is treated as not set, and an invalid one shows `Must be a valid URL` under the input.
- **Mock API** (`authors.mock.ts`): create and update both trim the value, and store an empty one as not set.
- **Detail page** (`author-detail-page.tsx`): a `Website` row, showing `—` when it isn't set.

New tests:
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): create stores a trimmed website and leaves it unset when given only spaces; update sets a trimmed website and clears it when given an empty string.
- **Screens** (new `author-website.test.tsx`): the input is marked optional; an invalid URL shows the error and blocks saving; creating with a website shows it on the detail page; creating without one shows `—`; setting it from the edit form shows it on the detail page.

**Clearing a saved website from the edit form doesn't work.** If you empty the input and save, the form leaves the field out of the request, so the mock API keeps the old value. Country already behaves this way. The API itself does clear the value when sent an empty string, but the form never sends one. I left this alone because it's how the existing form handles every optional field. Say if you want it changed.

Also, the website is shown on the detail page as plain text, not as a link.
