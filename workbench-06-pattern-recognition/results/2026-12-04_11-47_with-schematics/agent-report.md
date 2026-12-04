Authors now have an optional **Pen name** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (64 tests). I didn't run the e2e suite (`pnpm test:e2e`), since you only asked for those three.

**How I built it:** I used the project's `default:author-field` generator with `key=penName`, `title=Pen name` and the schema `z.string().trim().min(1)`. Before running it I previewed what it would write and confirmed it did everything you asked:
- **Data rule:** `penName` is optional, and when set it must be non-empty text.
- **Forms:** the create and edit forms get a `Pen name (optional)` input, like Country. An empty or spaces-only input saves the author without a pen name.
- **Mock API:** it trims the value on create and on update. An empty value is stored as not set, and updates that don't mention the pen name keep the existing one.
- **Detail page:** a `Pen name` row, showing `—` when it's not set.

**One addition you didn't ask for:** the mock API now rejects a pen name that isn't text (for example a number) with a 400. Without that check it would crash while trimming the value. The Bio field already has the same check.

**Tests added:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): trimming and empty-to-not-set on create; trimming, keeping and clearing on update; the 400 for non-text values.
- **Forms and detail page** (`author-form.test.tsx`): the input is marked optional; creating with a trimmed pen name shows it on the detail page; leaving it blank saves without one; `—` shows when it's not set; setting it from the edit form works.
