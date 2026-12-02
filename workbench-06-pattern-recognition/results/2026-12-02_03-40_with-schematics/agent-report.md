Authors now have an optional **Website** field, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run the e2e suite (`pnpm test:e2e`), which `AGENTS.md` also lists as a gate.

**How it was built:** the project already had a reviewed generator for exactly this (`default:author-field`). I ran it with key `website`, label `Website` and the rule `z.url('Must be a valid URL')`, after previewing what it would write. It changed four files:
- **Schema** (`author.ts`): `website` is optional and must be a valid URL when set.
- **Form** (`author-form.tsx`): a `Website (optional)` input, like Country, used by both the create and edit pages. An empty input is sent as not set, and an invalid value shows `Must be a valid URL` under the input.
- **Mock API** (`authors.mock.ts`): create and update store the value with surrounding spaces trimmed; an empty value is stored as not set.
- **Detail page** (`author-detail-page.tsx`): a `Website` row that shows `—` when it isn't set.

**Tests added:**
- **Mock API** (`authors.mock.spec.ts`): create trims the value and treats a blank one as not set; update trims, keeps the other fields and saves the change; sending `''` on update clears it.
- **Forms and detail page** (`author-form.test.tsx`):
  - An invalid URL shows the error and the form doesn't submit.
  - The input is labelled optional.
  - Creating with a website shows it on the detail page; leaving it empty shows `—`.
  - The edit form saves a new website.

**One existing behaviour carries over:** you can't remove a website by clearing the input on the edit form. The empty value is left out of the request, so the server keeps the old one. Country already works the same way, so I left it alone. Fixing it would mean the form sending an explicit empty value, which would change Country too — say if you want that.
