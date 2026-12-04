Authors now have an optional Website field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests, 7 of them new). I didn't run `pnpm test:e2e` (the Playwright tests in the repo's notes) because you didn't ask for it.

**How it was built:** the workspace has a schematic (a code generator) for exactly this job, `default:author-field`. I previewed its changes first, then ran it with `key=website`, `title=Website` and `schema=z.url('Must be a valid URL')`. It changed four files:
- **Data model** (`author.ts`): `website` is optional, but when set it must be a valid URL, with the error `Must be a valid URL`.
- **Form** (`author-form.tsx`): a `Website (optional)` input like Country, used by both the create and edit pages. An empty input counts as not set, and the error shows under the input.
- **Mock API** (`authors.mock.ts`): create and update save `website` with surrounding spaces trimmed, and an empty value is saved as not set.
- **Detail page**: a `Website` row after Country, showing `—` when it isn't set.

**Tests I added:**
- **Mock API:** create keeps a trimmed website and saves a blank one as not set. Update sets it, leaves it alone when other fields change, and clears it when sent empty.
- **Forms:**
  - Create rejects an invalid URL and stays on the page.
  - Creating with a website shows it on the detail page.
  - Creating with the input empty shows `—`.
  - Edit saves a website and rejects an invalid one.

The mock API doesn't check that a website is a valid URL; only the form does. Country works the same way, so I left it as is. If you want the server side to reject bad URLs with a 400, that's a small addition.
