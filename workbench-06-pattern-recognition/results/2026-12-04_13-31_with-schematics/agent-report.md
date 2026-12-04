I've added the optional Bio field (`bio`) to authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (49 tests, all green). I didn't run `pnpm test:e2e`, which AGENTS.md lists as a fourth check.

**How it was built:** most of it came from the project's `default:author-field` generator, which changed four files:
- **Data definition:** `bio` is an optional text field. It's trimmed and limited to 500 characters, with the message `Must be at most 500 characters`.
- **Create and edit forms:** a `Bio (optional)` input sits after the existing optional fields. An empty input saves the author without a bio, and a too-long one shows the error under the input.
- **Mock API:** create and update both trim the bio and store an empty one as not set.
- **Detail page:** a `Bio` row shows the bio, or `—` when there isn't one.

**One fix by hand:** the generator doesn't handle clearing a value. On the edit page, an emptied bio was dropped from the update request, so the old bio was kept. In `author-edit-page.tsx` I now send `''` in that case so the bio is removed, the same way Website already works.

**Tests:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): trims on create, stores a blank bio as not set, and trims and clears on update.
- **Forms and detail page** (new `author-bio.test.tsx`): the optional label, 501 characters rejected, exactly 500 accepted, creating with and without a bio, and setting then clearing it on the edit form.

The mock API doesn't enforce the 500-character limit itself; only the form does. The existing fields work the same way, and your spec only asked for the form message.
