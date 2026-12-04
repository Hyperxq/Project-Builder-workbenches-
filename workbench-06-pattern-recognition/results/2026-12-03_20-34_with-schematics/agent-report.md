Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run the Playwright e2e tests (`pnpm test:e2e`), which AGENTS.md also lists.

I made the field with the project's `default:author-field` schematic (`--key=website --title=Website --schema="z.url('Must be a valid URL')"`). I previewed it before running and it did all four parts of the request:
- **Validation:** `website` is an optional URL; an invalid value shows `Must be a valid URL` under the input.
- **Forms:** the create and edit forms have a `Website (optional)` input. Leaving it empty saves the author without a website.
- **Mock API:** create and update store it with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page:** shows a `Website` row, with `—` when it isn't set.

**Tests added:**
- **Form and pages** (`author-form.test.tsx`): the input is labelled optional; an invalid URL shows the error and stays on the form; creating with a website shows it on the detail page; an author without one shows `—`; setting it from the edit form works.
- **Mock API** (`authors.mock.spec.ts`): create trims the value and stores spaces-only as not set; update trims it, and sending `""` clears it without changing other fields.

**Limitations:**
- **Clearing from the edit form:** emptying the Website input on an existing author doesn't remove the saved URL. The form leaves an empty input out of the request, and the update only changes fields it receives. The existing Country field already behaves this way. Clearing through the API with `website: ""` does work.
- **Spaces in the form:** a URL typed with surrounding spaces is rejected as invalid before it's sent, because the form checks the value without trimming. The trimming in the mock API only applies to values sent to it directly.

Ask if you want either changed. Also, running `builder validate default:author-field` without inputs stops with "key must be string" because the schematic needs its inputs. That's a limit of the check, not a problem in the code.
