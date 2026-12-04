Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 51 tests. I didn't run the e2e gate (`pnpm test:e2e`).

I generated the field with the project's `author-field` schematic (`--key=penName --title="Pen name" --schema="z.string().trim().min(1)"`). I checked what it wrote against your requirements:
- **Data rules:** `penName` is optional and must be non-empty text when set.
- **Forms:** the create and edit forms have a `Pen name (optional)` input next to Country, Website and Bio. A blank or spaces-only entry saves the author without a pen name.
- **Mock API:** create and update both store it with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page:** it shows a `Pen name` row before Status, with `—` when not set.

**Tests added:**
- **Mock API:** create stores a trimmed value and treats spaces-only as not set; update stores a trimmed value, leaves other fields alone, and clears it when sent `''`.
- **Forms:** the optional label is there; creating with `"  La Schweblin  "` shows `La Schweblin` on the detail page; creating with a blank entry shows `—`; editing an existing author saves the new value.

**Known gap:** on the edit form, clearing a pen name that was already set does not remove it. The form drops the empty field from the request, so the API keeps the old value. Country, Website and Bio already behave this way, so I left it alone. The API itself does clear the value when sent `penName: ''`. Fixing this means changing how the form sends cleared fields, which would be a separate change.
