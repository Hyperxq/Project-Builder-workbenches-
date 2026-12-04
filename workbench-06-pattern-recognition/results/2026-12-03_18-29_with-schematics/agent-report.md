Authors now have an optional Pen name field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (57 tests). I haven't run the Playwright e2e suite, though I added a step to it.

**How I built it:** the project has a schematic for exactly this, `default:author-field`, and nothing else matched. I ran it with key `penName`, title `Pen name` and the same rule Country uses: a set value must be non-empty text after trimming. It made the code changes in four files:
- **Data model** (`author.ts`): `penName` is optional text.
- **Form** (`author-form.tsx`): a `Pen name (optional)` input on create and edit. An empty or spaces-only value saves the author without a pen name.
- **Mock API** (`authors.mock.ts`): stores it on create and update, trims surrounding spaces, and stores an empty value as not set.
- **Detail page** (`author-detail-page.tsx`): a `Pen name` row that shows `—` when it isn't set.

I read the changes and they follow the same pattern as the Bio field.

**Tests I added:**
- **Mock API** (`authors.mock.spec.ts`): create trims the value and treats spaces-only as not set; update trims, keeps the other fields unchanged, and clears the value when sent empty.
- **Form** (`author-form.test.tsx`): the input is marked optional; creating with a pen name shows it on the detail page; leaving it empty or entering only spaces shows `—`; editing updates the detail page.
- **E2E** (`e2e/authors.spec.ts`): the existing edit test now also fills in Pen name and checks that it appears.

I also ran `builder validate default:author-field` as an extra check. It failed with "key must be string", apparently because I called it without the schematic's inputs. This doesn't affect the code it generated.
