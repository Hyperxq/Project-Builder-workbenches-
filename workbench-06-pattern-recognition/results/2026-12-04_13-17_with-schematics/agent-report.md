Authors now have an optional Bio field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (50 tests). I didn't run the e2e tests.

I generated most of it with the project's `default:author-field` schematic (key `bio`, title `Bio`, 500-character limit). I checked its preview before running it and it matched what you asked for.

- **Schema** (`author.ts`): `bio` is optional, and a set value can be at most 500 characters, with the message `Must be at most 500 characters`.
- **Forms** (`author-form.tsx`): the create and edit forms have a `Bio (optional)` input, like Country. A longer bio shows the error under the input. An empty or all-spaces input saves the author without a bio.
- **Mock API** (`authors.mock.ts`): create and update both store `bio` with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page**: a `Bio` row, showing `—` when there is no bio.

**Tests added:**
- **Mock API** (`authors.mock.spec.ts`): on create, a bio is trimmed, and an empty or missing one stays unset. On update, it is trimmed, kept when other fields change, and cleared by an empty value.
- **Forms** (`author-form.test.tsx`): the input is marked optional, 501 characters is rejected with the message, exactly 500 is accepted, creating with a bio shows it on the detail page, an empty bio shows `—`, and editing sets the bio.

**Behaviours to know about:**
- The limit is checked before trimming, so a 500-character bio with extra spaces around it is rejected even though the trimmed text would fit.
- The bio input is a single-line text box, the same as Country. If you want a multi-line text area, that's a small follow-up.
- Like the existing fields, the mock API doesn't enforce the 500-character limit itself; only the forms check it.
- After generating, I tried the schematic's own check (`builder validate default:author-field`), but it failed before checking anything because it needs the schematic's inputs passed in again.
