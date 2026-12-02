Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` pass (62 tests), and so does `pnpm test:e2e` (7 tests).

**What changed**
- **Data shape** (`author.ts`): `penName` is an optional string that is trimmed and can't be empty when set.
- **Forms** (`author-form.tsx`): there's a `Pen name (optional)` input after Country. Spaces around the value are trimmed, and a blank input is treated as not set.
- **Edit page** (`author-edit-page.tsx`): when you clear the field, the page sends `''` so the mock API removes the stored pen name. Without this, an empty value would be dropped from the request and the old pen name would stay. Website and Bio already work this way.
- **Mock API** (`authors.mock.ts`): create and update store the trimmed pen name, and an empty or whitespace-only value is stored as not set. A value that isn't text (e.g. a number) is rejected with 400.
- **Detail page**: it shows `Pen name`, or `—` when there isn't one.
- **Sample data**: Jorge Luis Borges now has the pen name `H. Bustos Domecq`, so the detail page has an example to show.

**Tests**
- **Mock API tests:** trimming and empty-as-not-set on create, the 400 for non-text values, and setting, keeping and clearing it on update.
- **Form tests:** the field is labelled optional; creating with and without a pen name; display on the detail page; editing and then clearing it.
- **E2E test:** the existing edit scenario now also fills in and checks a pen name.

The author list search doesn't include pen names, because the request didn't ask for it.
