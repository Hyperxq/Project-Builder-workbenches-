Authors now have an optional `website` field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (24 tests), and `builder validate` reports no findings. I didn't run the e2e suite (`pnpm test:e2e`).

**How it was built:** the repo has a reviewed Project Builder schematic for exactly this (`default:author-field`), so I ran it with key `website`, label `Website` and schema `z.url('Must be a valid URL')`. It changed four files:
- **`author.ts`:** `website: z.url('Must be a valid URL').optional()` in the author schema.
- **`author-form.tsx`:** a `Website (optional)` input on the create and edit forms, built the same way as Country. An empty input becomes "not set", so it passes validation, and an invalid URL shows `Must be a valid URL` under the input.
- **`authors.mock.ts`:** create and update both store `website?.trim() || undefined`, so surrounding spaces are trimmed and an empty value is stored as not set.
- **`author-detail-page.tsx`:** a `Website` row, showing `—` when it's not set.

**Tests added:**
- **Mock API (`authors.mock.spec.ts`):** create trims the value and drops a blank one; update trims, keeps the value when other fields change, and clears it when sent `''`.
- **Forms and detail page (`author-form.test.tsx`):** an invalid URL shows the error and the page stays on the form; the input is marked optional; creating with a website shows it on the detail page; creating without one shows `—`; a fixture author with no website shows `—`; setting a website from the edit form works.

**One limitation:** clearing Website in the *edit* form does not remove a saved website. An empty input becomes "not set", which is dropped from the update request, and the mock API's partial update then keeps the old value. Country already behaves the same way, so I kept the field consistent and didn't change the shared behaviour. The mock API does clear the field when sent `''`, so the fix is to send `''` for cleared optional fields from the edit page. That would change Country too, so I left it for you to decide.
