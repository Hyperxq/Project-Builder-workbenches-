Authors now have an optional `penName` field, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (59 tests). I didn't run the e2e suite (`pnpm test:e2e`).

I used the project's `author-field` schematic to add it to the schema, forms, mock API and detail page:
- **Schema:** `penName` is optional, and when set it must be non-empty text (same rule as Country).
- **Forms:** the create and edit forms have a `Pen name (optional)` input. If you leave it empty, the author is saved without it.
- **Mock API:** create and update trim surrounding spaces, and an empty value is stored as not set.
- **Detail page:** shows `Pen name`, with `—` when it isn't set.

One addition you didn't ask for: the mock API now returns 400 when `penName` is sent as something other than text. Without that check, a payload like `penName: 42` would make the mock error out.

New tests:
- **Mock API:** trimming and empty-as-not-set on create; trimming, clearing with an empty value and the 400 for non-text on update.
- **Through the app:** the input is marked optional, creating with and without a pen name, the `—` on the detail page, and editing.
