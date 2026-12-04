Authors now have an optional **Website** field, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests, including the new ones). I didn't run `pnpm test:e2e`.

I generated it with the repo's `author-field` schematic, which matched the request, and then checked the four files it changed:
- **Validation** (`domain/author.ts`): `website` must be a valid URL when set, and shows `Must be a valid URL` otherwise.
- **Forms** (`author-form.tsx`): a `Website (optional)` input after Country, set up the same way. An empty input is treated as not set, so the author saves without it.
- **Mock API** (`authors.mock.ts`): create and update both store the value with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page** (`author-detail-page.tsx`): a `Website` row after Country, showing `—` when it isn't set.

**New tests:**
- In `mocks/domains/authors.mock.spec.ts`: on create, a URL with spaces around it is trimmed and a blank one isn't stored. On update, the value is stored trimmed, other fields stay the same, and sending `''` clears it.
- In a new `src/features/authors/presentation/author-website.test.tsx`: the input is marked optional; an invalid URL shows the error and the form doesn't submit; creating with a website shows it on the detail page; creating without one shows `—`; and the edit form can set a website.

**Bug:** on the edit form, you can't remove a website that's already saved. Clearing the input sends nothing for that field, and the update keeps the old value. Country has the same problem. The mock API does clear the field when it receives `''`, but the form never sends that. I left it alone because fixing it means changing how the form sends optional fields, which would change Country's behaviour too. Say if you want it fixed for both.
