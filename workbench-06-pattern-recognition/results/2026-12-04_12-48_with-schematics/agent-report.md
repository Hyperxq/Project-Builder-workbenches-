Authors now have an optional **Website** field, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (22 tests).

**How it was built:** most of the code came from the project's `default:author-field` generator, run with key `website`, title `Website` and the URL rule that shows `Must be a valid URL`. I previewed what it would write before running it, and re-checking afterwards found no differences. It changed four files:
- **Data model** (`author.ts`): `website` is optional and must be a valid URL when set.
- **Form** (`author-form.tsx`): a `Website (optional)` input like Country, used by both the create and edit pages. The error appears under the input, and an empty input saves the author without a website.
- **Mock API** (`authors.mock.ts`): create and update trim the value and store an empty one as not set.
- **Detail page**: a `Website` row after Country, showing `—` when not set.

**New tests:**
- `authors.mock.spec.ts`: on create, a value with spaces around it is stored trimmed and a blank one is stored as not set. On update, a website can be set, and sending `''` clears it.
- `author-website.test.tsx` (new), through the real app:
  - the input is marked optional;
  - an invalid URL shows `Must be a valid URL` and keeps you on the form;
  - creating with a website shows it on the detail page, and leaving it empty shows `—`;
  - the edit form can set a website.

**One limitation:** if you open an author that has a website, clear the input on the edit form and save, the old value stays. The empty input is left out of the update request rather than sent as `''`, so the server keeps what it had. Country already behaves this way, and the API itself clears the value when it receives `''`. The fix would be in the form or edit page, for example sending `''` for cleared optional fields. I didn't change it because the request didn't ask for it, but I can.

I didn't run `pnpm test:e2e` because it wasn't one of the checks you asked for.
