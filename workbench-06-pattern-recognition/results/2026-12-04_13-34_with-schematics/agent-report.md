Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 12 test files and 58 tests. I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists.

**How it was built:** I used the project's `default:author-field` generator (`--key=penName --title="Pen name" --schema="z.string().trim().min(1)"`). I previewed its changes first, then ran it. It added:
- the field to the author definition: optional, and non-empty text when set;
- a `Pen name (optional)` input on the create and edit forms, saved as not set when left empty;
- storage in the mock API on create and update, trimmed, with an empty value stored as not set;
- a `Pen name` row on the detail page, showing `—` when not set.

**One fix by hand:** the generator didn't change `author-edit-page.tsx`. Without that, clearing the pen name on the edit form would have quietly kept the old value, because an empty field isn't sent with the update. I made the edit page send `''` for an empty pen name, the same way Bio and Website already work. This is worth passing to whoever maintains the generator: it will leave out the same step for every new text field.

**Tests added:**
- `mocks/domains/authors.mock.spec.ts`: two tests covering create and update. Each checks that spaces are trimmed and that an empty value is stored as not set.
- `src/features/authors/presentation/author-pen-name.test.tsx`: checks that the input is marked optional, that create with and without a pen name shows the right value on the detail page, and that setting and then clearing it from the edit form works.

**Possible existing bug:** the edit page doesn't send `''` for Country either. From reading the code, clearing a country on edit probably keeps the old value. I didn't change it because it's outside this task.
