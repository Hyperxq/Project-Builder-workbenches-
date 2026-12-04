Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (65 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md lists as a fourth check.

**How it was built:** most of the change came from the `default:author-field` schematic (key `penName`, label `Pen name`, rule `z.string().trim().min(1)`, the same as Country). It added:
- the field to the author schema, so a set pen name must be non-empty text;
- a `Pen name (optional)` input on the create and edit forms, where an empty or all-spaces value is saved as not set;
- storage in the mock API on create and update, with surrounding spaces trimmed and empty values stored as not set;
- a `Pen name` row on the author detail page that shows `—` when it isn't set.

**Two changes by hand:**
- **Edit page** (`author-edit-page.tsx`): without this, clearing the pen name on the edit form wouldn't remove it — the old value would stay. The page now sends an empty value so the mock clears it, the same fix Website and Bio already use.
- **Mock API check:** the mock now returns 400 when `penName` is sent as something other than text, such as a number, instead of crashing.

**New tests:**
- In `mocks/domains/authors.mock.spec.ts`: trimming on create, empty values treated as not set, the 400 for non-text values, and on update that it's set, kept when other fields change, and cleared by an empty value.
- In the new `author-pen-name.test.tsx`: the input shows as optional, a value is saved trimmed and shown on the detail page, an empty input leaves it unset, `—` appears when it isn't set, and setting then clearing it works from the edit form.
