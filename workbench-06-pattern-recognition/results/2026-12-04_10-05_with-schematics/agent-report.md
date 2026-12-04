Authors now have an optional Website field across all four layers. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` pass (25 tests), and `builder validate` reports no findings. I didn't run `pnpm test:e2e`.

**How it was built:** I used the repo's `default:author-field` schematic with `--key=website --title=Website --schema="z.url('Must be a valid URL')"`. I checked its preview first, and it changed four files:
- **Schema:** `website: z.url('Must be a valid URL').optional()`.
- **Create and edit forms:** a `Website (optional)` input, set up the same way as Country. An empty input is treated as not set, and an invalid URL shows `Must be a valid URL` under the input.
- **Mock API:** on both create and update it stores `website?.trim() || undefined`, so surrounding spaces are trimmed and an empty value is stored as not set.
- **Detail page:** a `Website` row that shows `—` when it isn't set.

**Tests added:**
- `mocks/domains/authors.mock.spec.ts`: on create, the website is trimmed and an all-spaces value is stored as not set; on update, it's trimmed and sending `''` clears it.
- New `src/features/authors/presentation/author-website.test.tsx`:
  - Create form: the input is marked optional, and an invalid URL is rejected without leaving the page.
  - Creating with a website shows it on the detail page; leaving it empty shows `—`.
  - An existing author without a website shows `—` on the detail page.
  - Edit form: setting a website saves it, and an invalid URL shows the error.

**Known problem, not fixed:** you can't remove a saved website from the edit form. An emptied input is sent as "not set", which drops it from the update request, so the server keeps the old value. Country has the same problem today. The mock API clears the website correctly when it receives `''`. The fix would be for the edit form to send an explicit empty value for cleared fields. I left it alone because it changes how Country behaves too; tell me if you want it.
