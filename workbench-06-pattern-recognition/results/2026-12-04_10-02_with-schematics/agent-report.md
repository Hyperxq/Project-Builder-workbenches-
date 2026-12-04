Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (65 tests). I didn't run `pnpm test:e2e`, the fourth gate listed in AGENTS.md.

**What I used:** the workspace's `default:author-field` schematic, run with key `penName`, title `Pen name` and the rule `z.string().trim().min(1)` (non-empty text, the same rule Country uses). It made four changes:
- **Entity definition:** `penName` is optional, and when set it must be non-empty text.
- **Create and edit forms:** a `Pen name (optional)` input. An empty or spaces-only value is treated as not set.
- **Mock API:** on create and on update it trims surrounding spaces and stores an empty value as not set.
- **Author detail page:** a `Pen name` row that shows `—` when it isn't set.

**Two fixes by hand:**
- **Clearing on edit:** with the schematic alone, emptying Pen name on the edit form wouldn't remove a saved value. The empty field was left out of the save request, so the API kept the old value. The form now sends `penName: ''`, which the API stores as not set. Website and Bio already work this way. The schematic doesn't handle this, so its owner may want to add it.
- **Mock API check:** a non-string `penName` now gets a 400 error instead of crashing, like the existing check on `bio`.

**Tests added:**
- **Mock API** (`authors.mock.spec.ts`): create stores the trimmed value and leaves blank or missing values unset; a non-string value is rejected with 400; update sets, keeps, blanks and clears the value.
- **Forms and detail page** (`author-form.test.tsx`): the input is labelled optional; creating with a value shows it trimmed on the detail page; leaving it empty saves the author without it and shows `—`; on edit you can set it and then clear it.

Country has the same clearing problem as Pen name had: emptying it on edit keeps the old value. I left it alone because it's outside this change.
