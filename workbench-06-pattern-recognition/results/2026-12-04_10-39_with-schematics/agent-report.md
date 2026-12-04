Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass: 60 tests in 12 files, including the new ones. I didn't run `pnpm test:e2e` (the Playwright suite AGENTS.md also lists), and I didn't add an e2e spec for the field.

**How it was built:** The repo's `author-field` generator does exactly this kind of change, so I ran it with `--key=penName --title="Pen name" --schema="z.string().trim().min(1)"` and checked what it wrote. It changed four files:
- **Validation rules** (`author.ts`): `penName` is optional, and when it's set it must be non-empty text.
- **Form** (`author-form.tsx`): a `Pen name (optional)` input on both create and edit, styled like Country. Leaving it empty, or typing only spaces, saves the author without a pen name.
- **Mock API** (`authors.mock.ts`): create and update both trim the value. An empty or spaces-only value means no pen name is stored, and so does `null` on update.
- **Detail page**: a `Pen name` row that shows `—` when it isn't set.

**New tests:**
- `mocks/domains/authors.mock.spec.ts`: on create, the value is trimmed, and a pen name that's only spaces or missing is not stored. On update, it's set and trimmed, unrelated updates leave it alone, and spaces or `null` clear it.
- `src/features/authors/presentation/author-pen-name.test.tsx`: the input appears and is marked optional on both forms. Creating with spaces around the name shows the trimmed name on the detail page, and an empty or spaces-only input shows `—`. Setting and then clearing it from the edit form also works.
