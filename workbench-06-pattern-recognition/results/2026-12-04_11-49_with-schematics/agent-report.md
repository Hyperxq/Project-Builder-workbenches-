Authors now have an optional Website field. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (23 tests, 7 of them new). I didn't run the e2e suite, since you only asked for those three.

**How it was built:** the project's `author-field` schematic matched this request, so I previewed it, then ran it with key `website`, label `Website` and the rule `z.url('Must be a valid URL')`. It made four small edits:
- **Rules:** `website` is an optional field that must be a valid URL when set (`domain/author.ts`).
- **Form:** a `Website (optional)` input on the create and edit forms, styled like Country. An empty input counts as not set, and an invalid one shows `Must be a valid URL` below it.
- **Mock API:** create and update both store `website` with surrounding spaces trimmed; an empty value is stored as not set.
- **Detail page:** a `Website` row that shows `—` when it isn't set.

**Tests added:**
- `mocks/domains/authors.mock.spec.ts`: create stores the trimmed website and treats blank as not set; update sets a trimmed value and clears it when sent `''`.
- `src/features/authors/presentation/author-website.test.tsx`: the input is marked optional; an invalid URL shows the error and doesn't submit; creating with or without a website shows the value or `—` on the detail page; the edit form can set a website.

**One limitation:** you can't remove a website through the edit form. Emptying the input sends no `website` at all, and the update merges with what's stored, so the old value stays. The mock API does clear it when it receives `website: ''` (tested), but the form never sends that. Country already behaves the same way and I left it as is. Fixing it means the edit form would need to send `''` or `null` for emptied optional fields — say if you want that.
