Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run the e2e suite (`pnpm test:e2e`), since you asked for the other three.

**How:** the repo's `default:author-field` schematic covers this exact change, so I ran it with `key=website`, `title=Website` and `schema=z.url('Must be a valid URL')`. I checked its preview against your spec before running it. It changed four files:
- **`author.ts`:** `website: z.url('Must be a valid URL').optional()`.
- **`author-form.tsx`:** a `Website (optional)` input next to Country, used by both the create and edit forms. An empty input counts as not set, so it passes validation, and an invalid URL shows `Must be a valid URL` under the input.
- **`authors.mock.ts`:** create and update both store `website?.trim() || undefined`.
- **`author-detail-page.tsx`:** a `Website` row that shows `—` when it isn't set.

`builder validate` reports no difference between the code and what the schematic generates.

**New tests:**
- **Mock API** (`authors.mock.spec.ts`): create trims the website and stores a blank one as not set; update sets it (trimmed) and clears it when sent `''`.
- **UI** (`author-form.test.tsx`): an invalid URL shows the error and stays on the form; the input is labelled optional and an author saves without it; a website entered on create shows on the detail page; the detail page shows `—` when it isn't set; the edit form can set it.

**One gap, which Country already has:** clearing Website in the edit form doesn't remove the saved value. The form sends nothing for an empty field, and the mock's update keeps any field it isn't sent. The API does clear it when sent `website: ''`, and a test covers that. To fix it in the form, it would have to send an explicit empty value for cleared fields. I left that alone to keep this change to what you asked for, but I can do it for both fields next.
