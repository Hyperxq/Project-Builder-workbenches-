Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (59 tests), and `builder validate` reports no findings. I didn't run the e2e suite.

**One problem you should know about:** if an author already has a pen name, clearing the input on the edit form doesn't remove it. The empty input is dropped from the update request, so the mock API keeps the old value. This was already true for Country, Website, Birth year and Bio. I matched those fields rather than change how editing works for all of them. Leaving the field empty does work when creating an author, and the mock API clears the value when sent `""` or spaces directly. Fixing it would mean sending cleared fields as `null` (or `""`) on update, for all five fields. Tell me if you want that.

**What I did:** I generated most of it with the project's `default:author-field` schematic, which made these changes:
- **Domain:** `penName: z.string().trim().min(1).optional()`, so when it is set it is non-empty text.
- **Forms:** a `Pen name (optional)` input on the create and edit forms, like Country. An empty or spaces-only input is treated as not set.
- **Mock API:** stores the value trimmed on create and on update, and an empty or spaces-only value is stored as not set.
- **Detail page:** a `Pen name` row that shows `—` when it is not set.

I also added a check in the mock API that returns 400 if `penName` is not a string. Without it, a value like `42` would crash the handler.

**Tests added:**
- **Mock API:** saving on create with spaces trimmed; blank, empty or missing values ending up not set; the 400 for a non-string; saving on update; the value surviving an unrelated update; and clearing it by sending spaces.
- **Forms:** the field is labelled optional; creating with a pen name shows it trimmed on the detail page; creating with a blank one shows `—`; saving one from the edit form shows it on the detail page.
