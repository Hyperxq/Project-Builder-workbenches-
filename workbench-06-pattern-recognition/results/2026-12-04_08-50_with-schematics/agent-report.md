Authors now have an optional Pen name field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (60 tests). I didn't run the e2e suite (`pnpm test:e2e`).

**How it was built:** most of it came from the project's `default:author-field` schematic, run with `--key=penName --title="Pen name" --schema="z.string().trim().min(1)"`. That's the same rule Country uses, so a set value is always non-empty text. It changed four places:
- **Data model** (`author.ts`): adds the optional `penName` field.
- **Form** (`author-form.tsx`): adds a `Pen name (optional)` input to create and edit. An empty input is treated as not set.
- **Mock API** (`authors.mock.ts`): create and update now store `penName`, trimmed, with an empty value stored as not set.
- **Detail page** (`author-detail-page.tsx`): shows a `Pen name` row, with `—` when it's not set.

**Fix the schematic missed:** without it, clearing the pen name on the edit form wouldn't remove it. A cleared input is dropped from the update request, so the API keeps the old value. I added `penName: values.penName ?? ''` in `author-edit-page.tsx`, the same fix Website and Bio already have. Whoever maintains the schematic may want it to make this change too, since every new text field will need it.

**New tests:**
- **Mock API** (`authors.mock.spec.ts`): create trims the value and treats an empty one as not set; update stores it, keeps it when other fields change, and clears it with `''`.
- **Pages** (`author-form.test.tsx`):
  - the input is labelled optional
  - creating with it empty shows `—`
  - creating with `'  Sam S.  '` shows `Sam S.`
  - an existing author without one shows `—`
  - setting it and then clearing it on the edit form works

Country also seems to have the clearing problem: the edit page doesn't send it, so clearing it probably doesn't take effect. I didn't test or change that.
