Authors now have an optional **Pen name** (`penName`) field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (64 tests); I didn't run the e2e suite (`pnpm test:e2e`).

**What changed:** I generated most of it with the repo's `default:author-field` schematic, with key `penName`, label `Pen name` and rule "a non-empty text after trimming".
- **Data model:** `penName` is optional; when set it must be non-empty text.
- **Forms:** the create and edit forms have a `Pen name (optional)` input, placed like Country. Leaving it empty or typing only spaces saves the author without it.
- **Mock API:** create and update store it with surrounding spaces trimmed; an empty value is stored as not set.
- **Detail page:** a `Pen name` row shows the value, or `—` when it isn't set.

**One fix by hand:** the generated mock API calls `.trim()` on `penName`, so a value that isn't text (e.g. `42`) would have crashed the request. It now returns a 400 instead, the same way Bio is handled.

**Tests:**
- **`mocks/domains/authors.mock.spec.ts`:** two new tests check that create and update trim spaces, that empty or missing values are stored as not set, and that non-text values get a 400.
- **New `author-pen-name.test.tsx`:** checks the optional label, creating an author with and without a pen name, the `—` on the detail page, and setting it from the edit form.

**Not covered:** as with the other optional fields, emptying the input on the edit form leaves the saved pen name unchanged. The empty value isn't sent, so the server keeps the old one. Clearing a pen name only works through the API by sending an empty value.
