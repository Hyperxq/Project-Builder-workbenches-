Authors now have an optional `penName` field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (63 tests in 12 files). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md lists as a fourth check.

**What changed:**
- **Domain:** `penName` is optional, and when set it must be non-empty text.
- **Forms:** the create and edit forms have a `Pen name (optional)` input, set up the same way as Bio. An empty or spaces-only input saves the author without it.
- **Mock API:** create and update both trim the value and store an empty one as not set. I also made it reject a pen name that isn't text with a 400; without that check, such a value would crash the trim step.
- **Detail page:** shows a `Pen name` row, with `—` when it isn't set.
- **Edit page:** the repo's `author-field` schematic generated most of the above but left this out. When the input is emptied, the edit page now sends `''` so the API actually clears the pen name. Without it, emptying the field would quietly keep the old value.

**Tests:**
- **Mock API** (`authors.mock.spec.ts`): create trims and treats blank as not set, a non-text value gets a 400, and update trims, survives unrelated changes and can be cleared.
- **Pages** (new file `author-pen-name.test.tsx`): the input is marked optional, a trimmed value shows on the detail page, a blank one shows `—`, and the edit form can set and then clear it.

One thing I noticed but didn't change: the edit page doesn't send the empty value for Country either. Going by the comment in the code, emptying Country on the edit form probably doesn't clear it.
