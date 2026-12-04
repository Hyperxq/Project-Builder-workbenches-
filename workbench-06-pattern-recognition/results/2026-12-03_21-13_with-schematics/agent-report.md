Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests, 7 of them new). I didn't run the e2e suite (`pnpm test:e2e`).

**How it was built:** the project's `author-field` schematic adds exactly this kind of field. I previewed what it would generate, checked it against your spec, and ran it with `key=website`, `title=Website` and `schema=z.url('Must be a valid URL')`. It changed four files and I didn't need to edit any of them:
- **Author schema** (`author.ts`): `website` is optional, and when set it must be a valid URL.
- **Form** (`author-form.tsx`): a `Website (optional)` input, used by both the create and edit pages. An empty input is treated as not set, and an invalid value shows `Must be a valid URL` under it.
- **Mock API** (`authors.mock.ts`): create and update trim the value and store an empty one as not set.
- **Detail page** (`author-detail-page.tsx`): a `Website` row after Country, showing `—` when it isn't set.

**Tests added:**
- **Mock API tests:** create stores a trimmed website and treats a blank one as not set; update sets a trimmed website and clears it when sent `''`.
- **Page tests:** the input is marked optional, an invalid URL blocks submit and shows the message, creating an author with a website shows it on the detail page, the detail page shows `—` when it's empty, and the edit form saves a website.

**Known issue:** clearing a website that's already saved, from the edit form, doesn't remove it. The form drops the empty field from the update it sends, and the mock API keeps the old value for any field that's missing. Country already behaves this way, and the API itself does clear the value when it's sent `''`. Fixing it would mean the form sending `''` for cleared fields; I left that alone since it would change Country too.
