Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (60 tests, 8 new). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate.

**What changed.** Most of it came from the project's `author-field` generator (`builder execute default:author-field`), which made the same kind of change for Bio earlier:
- **Data rule:** `penName` is optional, and when set it must be non-empty text.
- **Forms:** a `Pen name (optional)` input on the create and edit forms, set up like Country. Leaving it blank or typing only spaces saves the author without a pen name.
- **Mock API:** stores it on create and on update, with surrounding spaces trimmed. An empty value is stored as not set.
- **Detail page:** a `Pen name` row that shows `—` when it's not set.

**One addition of my own:** the mock API now rejects a `penName` that isn't text (for example a number) with a 400. Without this check the mock would crash trying to trim it.

**Tests added:**
- In `mocks/domains/authors.mock.spec.ts`: trimming on create, empty stored as not set, non-text rejected on create and update, and trimming, keeping and clearing on update.
- In `author-form.test.tsx`: the optional label, creating with a pen name and seeing it on the detail page, a blank input giving `—`, the dash for an existing author, and editing.

**Known limitation (not fixed):** on the edit form, emptying a pen name that was already set doesn't remove it. The form leaves an empty field out of the request, and the update keeps whatever is already stored. Country, Website and Bio already behave the same way. Sending `penName: ''` straight to the API does clear it, and a test covers that. If you want the form to clear it too, it's a small separate change that would apply to all optional fields.
