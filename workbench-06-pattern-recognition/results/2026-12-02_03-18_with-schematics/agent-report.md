Authors now have an optional Website field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (22 tests), and `builder validate` reports no problems. I didn't run `pnpm test:e2e`, the fourth gate listed in AGENTS.md, and I didn't add Website steps to the browser test file.

**How it was built:** the repo already has a reviewed generator for exactly this ("Adds an optional field to the Author entity"). I previewed its output, confirmed it matched your spec, and ran it with key `website`, label `Website` and the rule `z.url('Must be a valid URL')`. It changed four files:
- **`author.ts`:** `website` is optional and must be a valid URL when set.
- **`author-form.tsx`:** a `Website (optional)` input sits after Country on both the create and edit forms. An empty input is treated as not set, and an invalid value shows `Must be a valid URL` under the input.
- **`authors.mock.ts`:** the mock API stores `website` on create and on update, with surrounding spaces trimmed and an empty value stored as not set.
- **`author-detail-page.tsx`:** the detail page shows a `Website` row, with `—` when it isn't set.

**New tests:**
- **Mock API (`authors.mock.spec.ts`):** creating an author stores the trimmed website and leaves a blank one unset. Updating sets it, keeps it when other fields change, and clears it when sent `''`.
- **Forms (`author-form.test.tsx`):**
  - An invalid URL shows the error and the form stays on the create page.
  - Creating with a website shows it on the detail page; creating without one shows `—`.
  - On the edit form, adding a website saves it and it shows on the detail page.

**One gap:** on the edit form, emptying the Website input doesn't remove a saved website. The form turns the empty input into "not set" and leaves the field out of the update, so the mock API keeps the old value. Country already behaves this way. The mock API itself clears the field correctly when sent `''`. Fixing it means changing how the form sends empty optional fields, which would change Country too. Should I do that next?
