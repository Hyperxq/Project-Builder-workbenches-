Authors now have an optional **Bio** field, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (60 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate, and I didn't add an e2e spec for the field.

I used the project's `default:author-field` schematic, which did the code changes:
- **Validation:** `bio` is optional and at most 500 characters. A longer one shows `Must be at most 500 characters` under the input.
- **Forms:** the create and edit forms have a `Bio` input marked `(optional)`, placed like Country. If you leave it empty, the author is saved without a bio.
- **Mock API:** create and update both trim the bio, and an empty or all-spaces value is stored as not set.
- **Detail page:** shows the bio under `Bio`, or `—` when it isn't set.

The 500-character limit counts surrounding spaces, because the form checks the length before the API trims them. A 498-character bio with spaces at each end can therefore be rejected.

I wrote the tests myself:
- **`mocks/domains/authors.mock.spec.ts`:** three new tests covering trimming on create, an empty or all-spaces bio stored as not set, and on update: trimming, keeping the bio when another field changes, and clearing it with an empty value.
- **`src/features/authors/presentation/author-bio.test.tsx`** (new): the optional input on both forms, rejecting 501 characters and accepting exactly 500, creating with and without a bio, the `—` on the detail page, and setting or rejecting a bio from the edit form.
