Authors now have an optional **Website** field on the create and edit forms, in the mock API, and on the detail page. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (22 tests). I didn't run or update the Playwright e2e suite.

- **Validation:** an invalid URL shows `Must be a valid URL` under the input and the form doesn't submit. Only `http` and `https` addresses count as valid, so `example.com` without the `https://` is rejected, as is `mailto:…`. The rule lives in the Author schema.
- **Form:** the `Website` input is marked optional like Country. Surrounding spaces are trimmed, and an empty input saves the author without a website.
- **Mock API:** create and update trim the value and store an empty one as not set. Unlike the original spec, the mock also returns a 400 for an invalid URL, using the same rule as the form. Updates that don't mention the website leave it as it was.
- **Detail page:** shows a `Website` row, with `—` when it isn't set.

**Clearing on edit:** updates only change the fields they send, and an empty input was being dropped from the request entirely. So clearing the website on the edit form would have kept the old one. The edit page now sends an empty string in that case, which the mock stores as not set. Country has the same problem today (clearing it on edit doesn't remove it), and I left that alone.

**Tests added:**
- **Mock API:** saving a website with spaces trimmed on create, blank stored as not set, invalid URL rejected with 400; setting, keeping, rejecting and clearing it on update.
- **Pages:** the invalid-URL message, creating an author with a website and seeing it on the detail page, `—` when none is set, and setting then clearing it through the edit form.

The changes are mainly in `domain/author.ts`, `author-form.tsx`, `author-edit-page.tsx`, `author-detail-page.tsx` and `mocks/domains/authors.mock.ts`.
