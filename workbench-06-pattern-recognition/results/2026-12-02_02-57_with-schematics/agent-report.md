Authors now have an optional **Website** field, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (24 tests). The e2e suite also passes (7 tests).

I generated the field with the project's `default:author-field` schematic, which was built for exactly this. It changed four files:
- **Domain** (`author.ts`): `website` must be a valid URL when set, otherwise it shows `Must be a valid URL`.
- **Form** (`author-form.tsx`): a `Website (optional)` input like Country, used by both the create and edit pages. An empty or spaces-only input saves the author without a website.
- **Mock API** (`authors.mock.ts`): create and update trim the value and store an empty one as not set.
- **Detail page**: a `Website` row before Status, showing `—` when it's not set.

New tests:
- **Mock API**: on both create and update, padded values are stored trimmed and blank ones are stored as not set.
- **Form and detail page**: the invalid-URL error appears on create and on edit, an author can be created with or without a website, editing the website shows the new value on the detail page, and `—` shows when it's not set.
- **e2e**: the existing edit test now also fills in Website and checks it appears.

**Limitation:** clearing a website that is already saved doesn't remove it. The form sends an empty input as "no value", which gets left out of the update request, so the mock keeps the old value. Country already behaves the same way and the request didn't cover clearing, so I left it alone. Fixing it would mean the form sends `''` (or `null`) for cleared fields; I can do that if you want.
