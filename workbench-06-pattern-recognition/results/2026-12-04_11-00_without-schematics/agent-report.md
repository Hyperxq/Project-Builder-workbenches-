Authors now have an optional Bio field (`bio`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (56 tests). I didn't run the Playwright e2e gate (`pnpm test:e2e`), which AGENTS.md also lists.

- **Validation:** a bio can be at most 500 characters. A longer one shows `Must be at most 500 characters` under the field. Surrounding spaces are trimmed before the length is checked, so 500 characters plus padding is accepted.
- **Forms:** the create and edit forms have a `Bio (optional)` field, placed like Country. Leaving it empty saves the author without a bio. I used a multi-line text box rather than the one-line input Country uses, since 500 characters is a lot for one line; it's a one-line swap if you'd rather match Country exactly.
- **Edit form:** clearing the field removes the bio, the same way Website already works.
- **Mock API:** it stores the bio on create and on update, trimmed, and treats an empty value as not set. A bio over 500 characters gets a 400 error. On update, both `""` and `null` remove the bio, and an update that doesn't mention `bio` leaves it as it was.
- **Detail page:** shows `Bio` with `—` when it isn't set. It spans the full width of the card and keeps line breaks.

**Tests added:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): trimming, empty or missing means not set, 500 accepted and 501 rejected on both create and update, and set, keep and clear on update.
- **Forms** (`author-form.test.tsx`): the field is marked optional, too-long bios are rejected on create and edit, a trimmed bio appears on the detail page, empty is saved as not set, `—` shows when unset, and edit can set and then clear it.
