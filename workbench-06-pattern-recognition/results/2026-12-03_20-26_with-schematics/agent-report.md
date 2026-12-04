I added the optional Bio field to authors, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (51 tests).

Most of the code came from the repo's `author-field` schematic, the same one that matches the earlier Website and Birth year changes. I ran it with a rule that allows at most 500 characters and shows `Must be at most 500 characters` when exceeded. It changed four places:

- **Data definition:** `bio` is an optional field on the author.
- **Create and edit forms:** a `Bio (optional)` input sits after Birth year. An empty or spaces-only value is saved as not set, and a value over 500 characters shows the error under the input and blocks saving.
- **Mock API:** create and update trim surrounding spaces and store an empty value as not set.
- **Detail page:** a `Bio` row sits before Status and shows `—` when there is no bio.

I wrote the tests myself:
- **Mock API (`authors.mock.spec.ts`):** trimming, and an empty value saved as not set, on both create and update.
- **Forms (`author-form.test.tsx`):** the optional label, 501 characters rejected, exactly 500 accepted, creating with a bio and with it left empty, the `—` on the detail page, and saving a bio from the edit form.

**Decision for you:** like Website, the 500-character limit is only checked in the form. A request sent straight to the mock API with a longer bio is still accepted. Adding the check to the mock is a small change, but no other optional field does it today, so I left it out.

The Bio input is a single-line text box, the same as the other optional fields. A multi-line text area might suit a 500-character bio better if you want one.
