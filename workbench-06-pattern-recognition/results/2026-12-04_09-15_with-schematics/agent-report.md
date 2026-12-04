Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (24 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

I generated the field with the repo's `author-field` schematic, which covers the same four places Country does, then read through what it wrote:

- **Domain:** `website: z.url('Must be a valid URL').optional()` in `author.ts`.
- **Form:** a `Website (optional)` input on both the create and edit forms. It shows `Must be a valid URL` under the input when the value is invalid, and an empty input saves the author without a website.
- **Mock API:** create and update both store the website with surrounding spaces trimmed, and an empty or all-spaces value is stored as not set. Like Country, the mock doesn't check the URL itself — only the form does.
- **Detail page:** a `Website` row next to Country that shows `—` when it isn't set.

**New tests:**
- `mocks/domains/authors.mock.spec.ts`: two cases checking that create and update trim the value, store an empty value as not set, and keep the website when an update doesn't include it.
- `src/features/authors/presentation/author-website.test.tsx` (new): run through the real app. They cover an invalid URL being rejected on create and on edit, creating with and without a website, the `—` on the detail page, and setting a website from the edit form.

The test run prints "Not implemented: Window's scrollTo()" warnings, which come from the jsdom test environment and don't fail anything.
