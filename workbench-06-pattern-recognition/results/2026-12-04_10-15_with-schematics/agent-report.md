Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass, with 65 tests in 12 files. I didn't run `pnpm test:e2e`, which AGENTS.md lists as a fourth check.

I generated the field with the repo's `default:author-field` schematic (key `penName`, label `Pen name`, rule `z.string().trim().min(1)`). I previewed it first, and it made exactly the changes in the request:

- **Data rules** (`author.ts`): `penName` is optional, and when set it must be non-empty text.
- **Create and edit forms**: there's a `Pen name (optional)` input, placed like Country. An empty input is sent as not set.
- **Mock API**: create and update both trim the value and store an empty one as not set.
- **Detail page**: a `Pen name` row shows the value, or `—` when it isn't set.

New tests:
- **Mock API** (`authors.mock.spec.ts`): create stores the value trimmed and drops a blank one; update sets it trimmed and clears it with an empty string.
- **Pages** (`author-pen-name.test.tsx`): the create form marks the input optional; a pen name entered with spaces shows trimmed on the detail page; a blank input saves the author with `—` shown; an existing author without one shows `—`; the edit form can set it.

The schematic did everything needed, so nothing was hand-written beyond the tests.
