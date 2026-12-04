Authors now have an optional Website field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run `pnpm test:e2e`.

**How it was built:** I used the project's `default:author-field` schematic with `key=website`, `title=Website`, `schema=z.url('Must be a valid URL')`. Before running it I previewed what it would change, and the result looked right. It added:
- the field to the author's data definition, with `Must be a valid URL` as the error for an invalid value;
- a `Website (optional)` input on the create and edit forms, styled like Country. Leaving it empty saves the author without a website;
- trimming in the mock API's create and update, so a blank value is stored as not set;
- a `Website` row on the detail page, showing `—` when it's not set.

**Bug fixed by hand:** the generated code couldn't remove a website on edit. Clearing the input sent no website value at all, so the update kept the old one. Now the edit page sends `''` for a cleared website, and the mock stores that as not set (`author-edit-page.tsx`).

**Tests added:**
- **Mock API** (`authors.mock.spec.ts`): create trims the website and stores a blank one as not set; update trims it, and `''` clears it.
- **Forms and detail page** (new `author-website.test.tsx`): the input is marked optional; an invalid URL shows `Must be a valid URL` and doesn't submit; creating with a website shows it on the detail page; creating without one shows `—`; the edit form can set a website and then clear it.

**Decision for you:** Country has the same edit bug: you can't clear an existing country by emptying the input. I left it alone because it's outside this change. It's a one-line fix next to the Website one if you want it.

The schematic doesn't generate tests; I wrote them by hand.
