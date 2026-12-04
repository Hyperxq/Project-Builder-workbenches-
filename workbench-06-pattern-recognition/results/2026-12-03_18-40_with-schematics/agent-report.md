Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (55 tests, including the new ones), and `builder validate` reported no problems. I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md also lists as a gate.

I generated the code with the project's `default:author-field` schematic and checked what it wrote:
- **Data model** (`author.ts`): `penName` is optional, and when set it must be non-empty text after trimming, the same rule as Country.
- **Forms** (`author-form.tsx`): there's a `Pen name (optional)` input on the create and edit forms. An empty or all-spaces value is sent as not set.
- **Mock API** (`authors.mock.ts`): create and update both store it with surrounding spaces trimmed, and an empty value is stored as not set. Updates that don't include it leave it unchanged.
- **Detail page**: it shows a `Pen name` row, with `—` when it isn't set.

New tests:
- **Mock API** (`authors.mock.spec.ts`): create trims the value and treats a blank one as not set. Update trims, leaves it alone on unrelated changes, and clears it when given an empty value.
- **Forms** (`author-form.test.tsx`): the input is marked optional; creating with a pen name shows it trimmed on the detail page; leaving it blank saves the author and shows `—`; editing an existing author can add one.

The mock API doesn't reject a pen name that isn't text (it would throw instead of returning a 400). Country, Website and Bio work the same way, so I kept it consistent.
