Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (64 tests). I didn't run the Playwright end-to-end tests (`pnpm test:e2e`), since you didn't ask for them.

I generated most of it with the project's `author-field` schematic (`builder execute default:author-field --key=penName --title="Pen name" --schema="z.string().trim().min(1)"`), then checked what it changed:

- **Schema** (`author.ts`): `penName: z.string().trim().min(1).optional()`, the same rule Country uses, so a set value can't be empty.
- **Create and edit forms** (`author-form.tsx`): a `Pen name (optional)` input. A blank or whitespace-only entry is sent as not set.
- **Mock API** (`authors.mock.ts`): on create and on update it trims surrounding spaces, and an empty value is stored as not set.
- **Detail page** (`author-detail-page.tsx`): a `Pen name` row showing `—` when not set.

**One addition you didn't ask for:** the mock API now rejects a `penName` that isn't text with a 400 error. Without that check, a value like a number would crash the handler when it tries to trim it.

**Tests added:**
- **Mock API** (`authors.mock.spec.ts`): the value is trimmed on create, an empty value is left out, it's trimmed on update, it survives updates that don't touch it, it's cleared by an empty value, and non-text is rejected with 400.
- **Forms and detail page** (`author-form.test.tsx`): the input is marked optional on both forms, creating with a padded pen name shows the trimmed value on the detail page, leaving it blank shows `—`, a seeded author without one shows `—`, and setting it from the edit form works.
