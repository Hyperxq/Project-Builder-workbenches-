Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run the Playwright end-to-end tests.

One problem: **on the edit form, clearing an existing website doesn't remove it.** An empty input is sent as "not set", which leaves the field out of the request. The update then keeps the old value. Country already behaves the same way; I matched it rather than change it. Fixing it means sending an explicit empty value when the input is cleared, for both fields — say if you want that.

**What changed**
- **Validation:** the website is trimmed and then checked as a URL. An invalid value shows `Must be a valid URL` under the input. Because it's trimmed first, a valid address typed with spaces around it isn't rejected.
- **Forms:** the create and edit forms have a `Website (optional)` input, built like Country. Leaving it empty saves the author without a website.
- **Mock API:** create and update store the website trimmed, and an empty or spaces-only value is stored as not set. The mock doesn't check that the value is a URL; it doesn't check country either.
- **Detail page:** shows a `Website` row, with `—` when it's not set.

I generated these changes with the repo's `author-field` schematic, which edited the four existing files (the entity schema, the form, the mock API and the detail page).

**New tests**
- **Mock API:** create trims the website, and a spaces-only value is stored as not set. Update trims it, and sending `""` clears it.
- **Forms and detail page:**
  - the input is marked optional
  - an invalid URL shows the error and the form isn't submitted
  - creating an author with a website shows it on the detail page
  - the detail page shows `—` when no website is set
  - setting a website from the edit form works
