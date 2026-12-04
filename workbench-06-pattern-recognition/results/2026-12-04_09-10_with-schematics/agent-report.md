Authors now have an optional **Bio** field, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass. That's 46 tests, 8 of them new for Bio. I didn't run `pnpm test:e2e`.

I used the repo's `author-field` schematic, which is meant for this kind of change. It covered all four parts of the spec:
- **Domain:** `bio` is an optional string of at most 500 characters. A longer one shows `Must be at most 500 characters`.
- **Forms:** the create and edit forms have a `Bio (optional)` input after Country, Website and Birth year. An empty or spaces-only value is sent as not set.
- **Mock API:** create and update trim the bio and store an empty one as not set. An unrelated update keeps the bio that's already stored.
- **Detail page:** a `Bio` row shows the bio, or `—` when it isn't set.

Two things go slightly beyond the spec:
- **The mock API also rejects a bio over 500 characters** with a 400, on both create and update. I added this by hand to match how it already rejects a bad birth year. Without it, a request that skips the form could store a longer bio.
- **The length is checked after trimming.** Surrounding spaces don't count toward the 500, and the form sends the bio already trimmed.

**Tests added:**
- **Form and page tests (5):** the field is marked optional; 501 characters shows the error and blocks saving; exactly 500 saves; a bio created with surrounding spaces shows trimmed on the detail page; no bio shows `—`; the bio can be edited.
- **Mock API tests (3):** trimming and blank-as-not-set on create; on update, the bio is set, kept after an unrelated change and cleared by an empty value; 400 for 501 characters on create and update, while exactly 500 is accepted.

`builder validate` reports no findings.
