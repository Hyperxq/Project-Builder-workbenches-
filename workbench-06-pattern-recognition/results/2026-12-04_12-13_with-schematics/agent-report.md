Authors now have an optional **Website** field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests). I didn't run the e2e suite (`pnpm test:e2e`), since it wasn't one of the three checks you asked for.

**What changed:** the project has a reviewed generator for exactly this kind of field (`default:author-field`), so I used it. I checked the code it wrote against each requirement:
- **Validation:** `website` must be a valid URL when set; otherwise the form shows `Must be a valid URL` under the input.
- **Forms:** the create and edit forms have a `Website (optional)` input, placed after Country. Leaving it empty saves the author without a website.
- **Mock API:** create and update both store the value with surrounding spaces trimmed, and an empty value is stored as not set.
- **Detail page:** shows a `Website` row after Country, with `—` when it isn't set.

**New tests:**
- **Mock API** (`mocks/domains/authors.mock.spec.ts`): creating trims spaces, and a blank value is left unset. Updating stores the value (it's still there on a later read), and sending `''` clears it.
- **Forms** (`author-form.test.tsx`): the Website input is marked optional on both forms. An invalid URL shows the error and keeps you on the page, for both create and edit. An author created with a website shows it on the detail page, and one created without shows `—`. Adding a website while editing shows it on the detail page.

**One gap, which Country already has:** on the edit page, clearing a website that was already saved doesn't remove it. The form turns the empty input into "not set" and leaves the field out of the update. The mock API then keeps the existing value, because updates only change the fields they're sent. Calling the API directly with `website: ''` does clear it. I left this alone because Country behaves the same way and fixing it changes how every optional field is sent on update. I can fix it for both fields if you want.
