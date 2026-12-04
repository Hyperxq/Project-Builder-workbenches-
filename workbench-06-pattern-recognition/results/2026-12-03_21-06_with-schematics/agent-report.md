Authors now have an optional **Bio** field, and `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (53 tests). I didn't run the e2e tests (`pnpm test:e2e`), since they weren't part of what you asked for.

- **Form:** the create and edit forms have a `Bio (optional)` input. Anything over 500 characters shows `Must be at most 500 characters` under it and the form doesn't submit. An empty input saves the author without a bio.
- **Mock API:** create and update trim the bio and store an empty one as not set. Saving other fields leaves an existing bio alone.
- **Detail page:** a `Bio` row shows the value, or `—` when it isn't set.

I used the workspace's `default:author-field` schematic for the field definition, the form input, the mock's create and update, and the detail row. It left two things out, which I added by hand:
1. **Clearing on edit:** without a fix, emptying the Bio input on the edit form didn't remove it. The edit page now sends an empty value so the bio is cleared, the same way Website works.
2. **Server-side length check:** the mock API now rejects a bio over 500 characters (after trimming) with a 400 error. This is the same kind of check it already does for Birth year.

The schematic has also missed the edit-form clearing step for Website and Birth year, so it's worth raising with whoever owns it.

**Tests:**
- `mocks/domains/authors.mock.spec.ts` covers trimming on create, an empty bio stored as not set, a 501-character bio rejected, and updates that set, keep and clear the bio.
- The new `src/features/authors/presentation/author-bio.test.tsx` covers the optional label, the error over 500 characters, exactly 500 being accepted, creating with and without a bio (value or `—` on the detail page), and setting then clearing a bio from the edit form.
