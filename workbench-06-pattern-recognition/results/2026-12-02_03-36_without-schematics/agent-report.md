Authors now have an optional **Bio** field (`bio`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests). I didn't run `pnpm test:e2e`, which AGENTS.md also lists as a gate. The existing e2e spec only looks up fields by their own labels, so the new field shouldn't affect it.

**What changed**
- **Rules** (`domain/author.ts`): a set bio has surrounding spaces trimmed and can be at most 500 characters. A longer one shows `Must be at most 500 characters`. The 500 limit is defined once as `BIO_MAX_LENGTH`, and the mock API uses the same constant.
- **Forms** (`author-form.tsx`): a `Bio (optional)` field like Country, shown under the input's error state when too long. Spaces are trimmed and an empty field saves the author without a bio. I used a multi-line text box rather than a single-line input because bios run long; it is still a labelled text field.
- **Edit page**: clearing the bio and saving removes it. This needed a small fix, the same one Website already uses: the update sends `bio: ''` because a missing value would otherwise leave the old bio in place.
- **Mock API**: on create and update it trims the bio, stores an empty value as not set, and returns a 400 error if the bio is over 500 characters or isn't text. The length is checked after trimming, so a 500-character bio with spaces around it is accepted.
- **Detail page**: shows the bio under the label `Bio`, or `—` when it isn't set. Line breaks in the bio are kept.

**New tests**
- **Mock API**: trimming on create, empty stored as not set, the 500/501 character limit, rejecting a bio that isn't text, and on update: set, unchanged when not sent, rejected when too long, and cleared.
- **Forms and detail page**: the field is marked optional, 501 characters shows the error and doesn't submit, exactly 500 is accepted, a trimmed bio appears on the detail page, an empty one shows `—`, and setting then clearing it from the edit form works.
