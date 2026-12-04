Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (40 tests). I didn't run the e2e tests (`pnpm test:e2e`), since you didn't ask for them.

**How I built it:** the repo's `default:author-field` schematic covered all four parts of the request, so I ran it with the number option turned on. It changed:
- **`author.ts`**: an optional whole number from 1000 to 2100. Every way it can fail shows `Must be a year from 1000 to 2100`. I moved that message into one constant, `BIRTH_YEAR_ERROR`, so the line isn't repeated.
- **`author-form.tsx`**: a `Birth year (optional)` number input after Website on the create and edit forms. An empty input saves the author without a birth year.
- **`authors.mock.ts`**: create and update store the value as sent, so a number is saved as a number.
- **`author-detail-page.tsx`**: a `Birth year` row that shows `—` when it isn't set.

**New tests:**
- **`author-birth-year.test.tsx`**:
  - the input is a number input marked optional
  - 999, 2101 and 1950.5 are rejected with the message
  - 1000 and 2100 are accepted
  - create with a year shows it on the detail page, and create with an empty input shows `—`
  - setting a year from the edit form works, and a year out of range is rejected there too
- **`authors.mock.spec.ts`**: the year is stored as a number on create, stays unset when left out, and is stored on update without changing the other fields.

**Behaviours to know about:**
- **Clearing the field on edit keeps the old year.** An empty input isn't sent to the API, so the stored value stays. Website behaves the same way.
- **The mock API doesn't check the year.** It stores whatever it receives, so a request that skips the form could save a string or a year out of range. It doesn't check Website either; I can add a 400 response for bad birth years if you want one.
