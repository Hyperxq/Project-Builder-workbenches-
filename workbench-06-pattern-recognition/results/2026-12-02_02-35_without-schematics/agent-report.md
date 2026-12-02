Authors now have an optional Website field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (28 tests). I didn't run the Playwright end-to-end tests (`pnpm test:e2e`) because they weren't on your list.

**What changed**
- **Validation** (`domain/author.ts`): `website` is optional and must be a valid URL, otherwise the form shows `Must be a valid URL`. I limited it to `http`/`https` addresses, so text like `javascript:alert(1)` is rejected. That matters because the detail page now renders the website as a link.
- **Form** (`author-form.tsx`): a `Website (optional)` input after Country, on both the create and edit forms. Spaces around the value are trimmed, and an empty input counts as not set, so it isn't validated.
- **Mock API** (`authors.mock.ts`): saves `website` on create and update, trims spaces, and stores an empty value as not set. It also returns a 400 error for an invalid URL, the same way it already does for a bad email.
- **Detail page**: a `Website` entry that shows the address as a link opening in a new tab, or `—` when it isn't set.
- **Sample data**: author 1 (García Márquez) now has a website, so the detail page has a filled-in example.

**Clearing on edit:** updates only change the fields they send, and a field left empty in the form was dropped from the request. So emptying Website on the edit form would have kept the old value. The edit page now sends an empty website in that case, which the mock API stores as not set. I checked that the new "clears the website" test fails without this fix. Country has the same problem (you can't clear it on edit) and I left it as is; say if you want the same fix there.

**Tests**
- **Mock API** (3 new tests in `authors.mock.spec.ts`): create stores a trimmed value and treats blank as not set; invalid URLs get a 400 on both create and update; an update can set the website, leaves it alone when it isn't sent, and clears it when empty.
- **Pages** (9 new tests in `author-website.test.tsx`): the input is marked optional, the error message appears and blocks saving on both forms, creating with and without a website, the detail page showing the value or `—`, and setting or clearing it from the edit form.
