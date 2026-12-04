Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (66 tests). I didn't run the Playwright e2e suite (`pnpm test:e2e`).

**What changed**
- **Entity:** `penName` is optional, and when set it must be non-empty text with surrounding spaces trimmed.
- **Create and edit forms:** there's a `Pen name (optional)` input. If you leave it empty or type only spaces, the author is saved without a pen name.
- **Mock API:** create and update store the trimmed value, and an empty value is stored as not set. I also made it reject a pen name that isn't text with a 400, which you didn't ask for. Without that check, a non-text value would make the mock throw an error instead of returning a proper validation response.
- **Detail page:** shows `Pen name`, with `—` when it isn't set.

I generated most of this with the project's `author-field` schematic, which updates the entity, form, mock API and detail page in one step. The extra mock check and the tests I wrote by hand, modelled on the earlier Bio change. Running `builder validate` on the schematic afterwards didn't work: it exits with "key must be string" when called without its inputs. That says nothing about the generated code, which the gates cover.

**New tests**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`):
  - create stores a trimmed pen name, and leaves it unset when it's empty or missing
  - update stores a trimmed pen name, and clears it when it's empty
  - a pen name that isn't text gets a 400
- **Forms and detail page** (`author-form.test.tsx`):
  - the input is marked optional
  - creating with a pen name shows it trimmed on the detail page
  - leaving it empty creates the author and shows `—`
  - an existing author without one shows `—`
  - saving from the edit form works
