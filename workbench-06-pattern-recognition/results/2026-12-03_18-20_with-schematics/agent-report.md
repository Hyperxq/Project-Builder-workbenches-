Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` (22 tests) all pass, and so does `pnpm test:e2e` (7 tests).

**How it was built:** the project already had a generator for this exact job, `default:author-field`. I previewed its output first, checked it was right, then ran it with `key=website`, `title=Website` and `schema=z.url('Must be a valid URL')`. It changed four files and I didn't need to edit any of them by hand:
- **Validation** (`author.ts`): `website` is optional, and a value that isn't a valid URL shows `Must be a valid URL` under the input.
- **Forms** (`author-form.tsx`): the create and edit forms have a `Website (optional)` input, placed and styled like Country. Leaving it blank saves the author without a website.
- **Mock API** (`authors.mock.ts`): create and update both save the website with surrounding spaces trimmed, and an empty value is saved as not set.
- **Detail page** (`author-detail-page.tsx`): shows a `Website` row, with `—` when there isn't one.

**Tests added:**
- **Mock API** (2 tests): create saves a trimmed website and treats an empty one as not set; update sets it (other fields unchanged) and clears it with an empty value.
- **Screen tests** (4 tests): the input is marked optional and an invalid URL shows the error; creating with a website shows it on the detail page; creating without one shows `—`; editing a website shows the new value on the detail page.
- **End-to-end**: the existing edit test now also fills in Website and checks it appears.

The mock API doesn't reject an invalid website itself; only the form checks it. That matches how the mock already treats Country. URLs typed with spaces around them still pass form validation and come back trimmed.
