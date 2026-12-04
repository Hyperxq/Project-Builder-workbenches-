Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run `pnpm test:e2e` or add to the e2e spec.

**How it was built:** the workspace has a schematic for adding an optional author field (`default:author-field`). I previewed what it would write, then ran it with `key=website`, `title=Website` and `schema=z.url('Must be a valid URL')`. It changed four files:
- **Schema** (`author.ts`): `website` is optional, and when set it must be a URL, otherwise the error is `Must be a valid URL`.
- **Forms** (`author-form.tsx`): a `Website (optional)` input after Country, used by both create and edit. An empty input counts as not set, and errors show under the input.
- **Mock API** (`authors.mock.ts`): create and update trim spaces from the value and store an empty one as not set.
- **Detail page:** a `Website` row that shows `—` when it isn't set.

**Tests added:**
- Mock API tests: create stores a trimmed value, and a blank one is left unset. Update sets the value, and `""` clears it.
- Page tests that drive the real app:
  - Website is marked optional.
  - An invalid URL shows `Must be a valid URL` and the form doesn't submit.
  - Creating with a website shows it on the detail page; creating without one shows `—`.
  - The edit form can set a website.

**One limitation, shared with Country:** if you edit an author and clear a website they already had, the old value stays. The form sends the empty field as `undefined`, which drops out of the request body, so the mock keeps the stored value. Sending `""` directly to the API does clear it. I left this as it is to match how Country works. Fixing it would mean sending `null` or `""` for cleared fields, and that would change both fields.
