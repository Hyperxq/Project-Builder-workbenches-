Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (25 tests, 9 of them new). I didn't run `pnpm test:e2e`.

**How it was built:** the workspace has a ready-made generator for adding an optional author field (`default:author-field`). I previewed its changes first, then ran it with `website`, `Website` and `z.url('Must be a valid URL')`. It changed four files, following the same pattern as Country:
- **Data model** (`author.ts`): `website` is optional and must be a valid URL when set.
- **Create/edit form** (`author-form.tsx`): a `Website (optional)` input. An empty input saves the author without a website, and an invalid one shows `Must be a valid URL` under the input.
- **Mock API** (`authors.mock.ts`): create and update both store it with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page** (`author-detail-page.tsx`): a `Website` row that shows `—` when it isn't set.

**Tests added:**
- `src/features/authors/presentation/author-website.test.tsx`: the field is marked optional, an invalid URL shows the error and keeps you on the form, creating with a website shows it on the detail page, leaving it empty shows `—`, an existing author without one shows `—`, and setting it from the edit form works.
- `mocks/domains/authors.mock.spec.ts`: create trims the value, a blank value is stored as not set, and update trims and clears it.

**One limitation:** on the **edit form**, clearing an existing website and saving doesn't remove it. The form turns an empty input into "no value", which isn't sent in the update, so the server keeps the old value. Country already behaves this way, and the mock API does clear the website when it gets an explicit `""`. Fixing it means changing how the edit form sends cleared fields, which would also affect Country, so I left it alone. Tell me if you want it fixed.
