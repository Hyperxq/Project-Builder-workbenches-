Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**How it was built:** I used the project's `default:author-field` schematic (with key `website`, label `Website`, and `z.url('Must be a valid URL')` as the rule). I previewed its changes before applying them. It updated four files:
- **Schema:** `website` is optional and must be a valid URL when set.
- **Forms:** the create and edit forms have a `Website (optional)` input like Country. An invalid URL shows `Must be a valid URL` under it, and leaving it empty saves the author without one.
- **Mock API:** create and update trim surrounding spaces and store an empty value as not set.
- **Detail page:** a `Website` row, showing `—` when it isn't set.

**A bug I fixed by hand:** on the edit form, clearing Website and saving kept the old URL. An emptied input is left out of the update request, so the existing value was never replaced. Now the edit page sends an empty value for a cleared Website, and the mock stores that as not set. Country has the same problem (clearing it on edit keeps the old value). I left it alone because it's outside this change; it's a one-line fix if you want it.

**Tests added:**
- `mocks/domains/authors.mock.spec.ts`: two cases checking that create and update trim the website, and that an empty or blank one is stored as not set.
- `src/features/authors/presentation/author-website.test.tsx`: five cases through the real app:
  - the input is marked optional
  - an invalid URL shows the error and the form doesn't submit
  - creating with a website shows it on the detail page
  - creating without one shows `—`
  - on the edit form, setting a website and then clearing it works (the bug above)

The schematic doesn't generate tests, so I wrote these by hand.
