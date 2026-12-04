Authors now have an optional **Website** field and everything you listed works. One gap: clearing a saved website on the edit form doesn't remove it (details below). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass. I didn't run the Playwright e2e tests or add to them.

I added the field with the repo's `author-field` generator (`key=website`, `title=Website`, `schema=z.url('Must be a valid URL')`) and checked the four files it changed:

- **`domain/author.ts`**: `website` is optional and must be a valid URL.
- **`author-form.tsx`**: a `Website (optional)` input, used by both the create and edit forms. An empty input is treated as not set, and an invalid URL shows `Must be a valid URL` under the input.
- **`mocks/domains/authors.mock.ts`**: create and update both trim the value and store an empty one as not set.
- **`author-detail-page.tsx`**: a `Website` row after Country, showing `—` when not set.

**New tests**
- **Mock API** (`authors.mock.spec.ts`): create stores the trimmed value and drops a blank one; update sets a trimmed value, keeps the other fields, and clears the website when sent `''`.
- **Forms** (`author-form.test.tsx`):
  - An invalid URL shows the error and the page doesn't move on.
  - The input is labelled as optional.
  - Creating with a website shows it on the detail page.
  - Leaving it empty shows `—`.
  - Setting a website from the edit form works.

**Clearing on edit:** if you empty the Website input on the edit form, the old value stays. The form leaves the empty field out of the update request, and the mock keeps whatever is already saved. Country already behaves this way, so I kept them consistent. Fixing it would mean having the form send the empty value on update; the mock already clears it when it receives `''`. That change would affect Country too, so I didn't make it — say if you want it.
