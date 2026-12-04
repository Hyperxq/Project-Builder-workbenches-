Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (62 tests). I didn't run the e2e tests (`pnpm test:e2e`), since you only asked for the three checks.

**What changed:**
- **Domain:** `penName` is a non-empty text when set, and optional.
- **Forms:** the create and edit forms have a `Pen name (optional)` input, like Country. Leaving it empty, or typing only spaces, saves the author without it.
- **Mock API:** it stores the pen name on create and on update, trims surrounding spaces, and stores an empty value as not set.
- **Detail page:** shows a `Pen name` row, with `—` when it's not set.

I used the project's `default:author-field` generator to make those changes. I checked its plan before running it, and it handled all four parts correctly.

**One addition you didn't ask for:** the mock now returns a 400 error if `penName` is sent as something other than text (for example a number). Without this, it would crash when trying to trim the value.

**New tests:**
- **Mock API:** saving a trimmed pen name on create, treating an empty one as not set, setting and clearing it on update, and the 400 for non-text values.
- **Forms and detail page:** the optional label, creating an author without a pen name, treating spaces-only as empty, showing it trimmed on the detail page, the `—` placeholder, and setting it from the edit form.
