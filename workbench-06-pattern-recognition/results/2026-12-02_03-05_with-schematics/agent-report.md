Authors now have an optional **Pen name** field (`penName`), and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (59 tests). I didn't run `pnpm test:e2e`.

I generated it with the project's `default:author-field` schematic, using the same validation as Country (`z.string().trim().min(1)`). It covers the four points you listed:
- **Schema:** when the field is set, it must be non-empty text.
- **Forms:** the create and edit forms have a `Pen name (optional)` input. Leaving it blank or typing only spaces saves the author without it.
- **Mock API:** create and update both store it with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page:** shows a `Pen name` row with `—` when it isn't set.

**Tests added:**
- **Mock API:** on create, the value is trimmed and stored; spaces-only or missing leaves it unset. On update, the value is trimmed, and sending `''` clears it.
- **Forms:** the input is labelled optional; creating with and without a value; the `—` on the detail page; editing a value and seeing it on the detail page.
- **End-to-end:** the existing edit test in `e2e/authors.spec.ts` now also fills in Pen name and checks it shows up.

**One problem in the app, not just this field:** on the edit form, emptying an optional field that already has a value doesn't clear it. The form leaves the empty field out of the update request, so the server keeps the old value. Country, Website and Bio behave the same way. The API itself does clear the value when it receives an empty string; that's tested. I wrote a test for clearing through the edit form, saw it fail for this reason, and took it out because the task didn't cover it. The fix would be for the edit form to send empty optional fields as an empty string or `null`. That would change how all four fields behave, so I've left it for you to decide.
