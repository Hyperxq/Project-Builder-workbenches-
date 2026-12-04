Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run the e2e suite.

I used the project's `default:author-field` schematic to add the field. It changed four files:
- **Validation:** a set value must be a URL, otherwise the form shows `Must be a valid URL`. Empty is allowed.
- **Create and edit forms:** a `Website (optional)` input below Country. Leaving it empty saves the author without a website.
- **Mock API:** stores the website on create and update, trims surrounding spaces, and treats an empty value as not set.
- **Detail page:** a `Website` row that shows `—` when the field isn't set.

**New tests:**
- In `mocks/domains/authors.mock.spec.ts`: on create, spaces are trimmed and a blank value is stored as not set; on update, the value is stored trimmed, survives unrelated updates, and `""` clears it.
- In `author-form.test.tsx`: the input is labelled optional, an invalid URL shows the error and blocks submit, creating with and without a website shows the right value or `—` on the detail page, and editing an author adds one.

**One thing to know:** in the edit form, emptying Website on an author who already has one does **not** remove it. An empty input is sent as "no value", which the API reads as "leave unchanged", so the old website stays. Country already works the same way, so I kept it consistent. If you want clearing in the form to remove a saved website, the form or API needs a small change; just ask.
