I've added the optional **Birth year** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (39 tests). I didn't run the e2e suite (`pnpm test:e2e`).

I used the repo's `default:author-field` schematic with the number option. It added:
- the validation rule: a whole number from 1000 to 2100, otherwise `Must be a year from 1000 to 2100` shows under the input
- a `Birth year (optional)` number input on the create and edit forms
- storing the value as a number in the mock API on create and update
- a `Birth year` row on the detail page, with `—` when it isn't set

**Clearing it on the edit form needed a fix the schematic doesn't cover.** An empty input sends nothing, so the mock API kept the old year. Website gets around this by sending an empty string, which doesn't work for a number. The edit page now sends `null` for an empty Birth year and the mock API removes the value. I added an `AuthorPatch` type in `src/features/authors/domain/author.ts` so update requests can carry that `null`, and switched the update API and its hook over to it.

**Beyond the spec, the mock API now rejects bad birth years with a 400.** Before, it only checked ID, name and email. It now refuses years outside 1000–2100, decimals, and text such as `"1978"`.

New tests:
- **Mock API:** saves the year as a number on create, leaves it out when not given, returns 400 for bad years, and on update sets, keeps and clears it.
- **Forms and detail page:** the input is a number field marked optional; 999, 2101 and 1978.5 each show the message and don't submit; creating with or without a year shows the right value; setting and then clearing it on the edit form works.
