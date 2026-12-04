Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run the Playwright e2e suite, since you didn't ask for it.

**How it was built:** most of it came from the workspace's `default:author-field` schematic (`--key=website --title=Website --schema="z.url('Must be a valid URL')"`), which made these changes:
- **Rule:** the author schema now has `website` as an optional field that must be a valid URL, and shows `Must be a valid URL` otherwise.
- **Forms:** the create and edit forms have a `Website (optional)` input next to Country. Leaving it empty saves the author without a website.
- **Mock API:** create and update store the value with spaces trimmed, and store an empty value as not set.
- **Detail page:** there's a `Website` row that shows `—` when no website is set.

**One fix by hand:** without it, a website could never be removed once saved. Clearing the input on the edit form sent nothing for that field, so the update kept the old value. The edit page now sends an empty string for a cleared website, which the mock API stores as not set (fix in `author-edit-page.tsx`). I checked that the new test for this fails without the fix.

**Tests added:**
- **Mock API (`authors.mock.spec.ts`):** trimming on create, blank stored as not set, and on update: setting it, keeping it when other fields change, and clearing it.
- **Forms and detail page (`author-form.test.tsx`):** an invalid URL shows the error and doesn't submit; the input is labelled optional; creating with a website shows it on the detail page; `—` appears when it isn't set; and the website can be set and then cleared from the edit form.

**Same problem with Country:** clearing Country on the edit form doesn't remove it either. I left that alone to keep this change to Website, but it's the same one-line fix if you want it.
