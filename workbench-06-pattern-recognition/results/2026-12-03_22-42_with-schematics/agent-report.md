Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (72 tests, including the new ones). I didn't run the Playwright e2e tests (`pnpm test:e2e`).

I used the repo's `default:author-field` schematic (key `penName`, label `Pen name`, schema `z.string().trim().min(1)`). It made these changes:
- **Data model:** `penName` is an optional, non-empty text.
- **Forms:** the create and edit forms have a `Pen name (optional)` input like Country. An empty or blank input saves the author without a pen name.
- **Mock API:** create and update both store it with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page:** a `Pen name` row shows the value, or `—` when it isn't set.

I added two things by hand:
- **Clearing on edit:** the edit page now sends `penName: ''` when the input is emptied, like Bio does. Without this, clearing the field would keep the old pen name, because the update only changes fields it receives.
- **Mock validation:** the mock API now returns 400 if `penName` isn't text. Before, a value like a number would have made it crash when trimming.

**Tests:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): trimming and empty-as-not-set on create, the 400 for non-text values, setting it on update, keeping it when other fields change, and clearing it with `''`.
- **Screens** (new file `src/features/authors/presentation/author-pen-name.test.tsx`): the optional label, creating an author with a pen name and seeing it on the detail page, a blank input saving none, the `—` placeholder, and setting and clearing it on the edit form.

The edit page doesn't send an empty Country when that input is cleared, so clearing Country probably doesn't remove the stored value. I didn't change that because it's outside this task.
