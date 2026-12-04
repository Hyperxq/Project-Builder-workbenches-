Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (26 tests across 3 files). I didn't run the Playwright e2e suite.

**What changed**
- **Validation** (`domain/author.ts`): `website` is optional, and when set it must be a valid URL, otherwise the form shows `Must be a valid URL` under the input. Only `http` and `https` addresses are accepted, so something like `mailto:x` is rejected. That restriction is my choice, not part of the spec.
- **Form** (`author-form.tsx`): there's a `Website (optional)` input after Country on both create and edit. Spaces are trimmed and an empty input means not set, so leaving it blank saves the author without a website.
- **Mock API** (`authors.mock.ts`): create and update both save the website trimmed, and an empty or blank value is stored as not set. A value that isn't a valid URL (or isn't text) gets a 400. It reuses the URL check from `author.ts` so the mock and form agree.
- **Detail page**: shows `Website` with the value, or `—` when it isn't set.

**One fix you didn't ask for:** an update only changes the fields it receives. The form sends nothing for an empty optional field, so clearing a saved website on the edit form would have quietly kept the old one. The edit page now sends `website: ''` when the input is empty, and the mock stores that as not set.

**Tests added**
- **Mock API:** a trimmed website is saved on create; a blank one is stored as not set; invalid values get a 400 on create and update; and an update can set, keep and clear it.
- **UI:** the input is labelled optional; an invalid URL shows the error and the form doesn't submit; creating with and without a website shows the right value on the detail page; `—` appears when it's not set; and the edit form can set and then clear it.

**Not changed:**
- **Country has the same clearing bug:** on the edit form, emptying a saved country keeps the old value. I left it alone because it's outside this change.
- **No sample data:** none of the existing sample authors has a website.
