Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (59 tests across 8 files). I didn't run the Playwright e2e tests (`pnpm test:e2e`) and didn't add an e2e test for this field.

- **Data model:** `penName` is optional; when set it is trimmed and can't be empty.
- **Forms:** the create and edit forms have a `Pen name` input marked "(optional)", placed after Country. Surrounding spaces are trimmed, and an empty or spaces-only value saves the author without a pen name.
- **Edit page:** when you clear the field and save, the edit page sends `penName: ''` so the stored pen name is actually removed. Leaving it out of the request would keep the old value.
- **Mock API:** it stores the pen name on create and on update, trims spaces and treats an empty value as not set. Like Bio, a value that isn't text (e.g. `42`) gets a 400 error.
- **Detail page:** shows `Pen name`, between Birth year and Bio, with `—` when it's not set.

**Tests added:**
- **Mock API:** create trims the value, treats blanks as not set and rejects non-text; update sets, keeps and clears it.
- **Form and pages:** the input is shown as optional, a trimmed value appears on the detail page, an empty value is saved as not set, the detail page shows `—`, and the edit form can set and then clear the pen name.

Country has the same clearing problem: the edit page doesn't send a cleared Country, so the old value probably stays after saving. I didn't change that in this session.
