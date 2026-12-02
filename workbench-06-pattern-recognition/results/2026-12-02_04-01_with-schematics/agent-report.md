Authors now have an optional **Website** field, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (22 tests, including the new ones). I didn't run the Playwright end-to-end tests (`pnpm test:e2e`).

I added the field with the project's `author-field` generator and then checked what it changed:
- **Validation:** a set value must be a valid URL. An invalid one shows `Must be a valid URL` under the input.
- **Forms:** the create and edit forms have a `Website (optional)` input after Country. Leaving it empty saves the author without a website.
- **Mock API:** create and update both store the website, trimmed, and an empty or spaces-only value is stored as not set.
- **Detail page:** a `Website` row before Status shows the value, or `—` when it isn't set.

**New tests:**
- In `mocks/domains/authors.mock.spec.ts`: trimming on create and update, an empty or blank value stored as not set, and an update changing only the website.
- In `author-form.test.tsx`: the invalid-URL error, creating with a website (then shown on the detail page), creating without one (shows `—`), and adding a website from the edit form.

**Known gap, also true for Country:** emptying an existing website in the edit form doesn't remove it. The form drops empty fields from the update request, and the mock keeps the old value for any field that isn't sent. The API itself does clear it when sent `website: ""`, which a test covers. Fixing the form would mean changing how it sends empty fields for every optional field, so I left it alone. Say if you want it.
