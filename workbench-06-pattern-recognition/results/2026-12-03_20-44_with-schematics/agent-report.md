Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (61 tests), and `builder validate` found no problems. I didn't run `pnpm test:e2e`, the fourth check AGENTS.md lists.

**How:** the repo has a schematic made for this, `default:author-field`. I ran it with key `penName`, label `Pen name` and schema `z.string().trim().min(1)` (the same rule Country uses). I checked the four files it changed and they needed no edits:
- **`author.ts`**: `penName` is optional, and when set it must be non-empty text.
- **`author-form.tsx`**: the create and edit forms have a `Pen name (optional)` input, laid out like Country. Leaving it empty, or typing only spaces, saves the author without a pen name.
- **`authors.mock.ts`**: the mock API stores the pen name on create and update with surrounding spaces trimmed. An empty or all-spaces value is saved as not set.
- **`author-detail-page.tsx`**: the detail page shows a `Pen name` row, with `—` when it isn't set.

**Tests added** (I wrote these by hand, following the earlier Bio tests):
- `mocks/domains/authors.mock.spec.ts`:
  - On create: the value is trimmed, and a blank, empty or missing value is not stored.
  - On update: the value is trimmed, other fields keep their values, and the pen name survives an update that doesn't include it. Sending only spaces clears it.
- `author-form.test.tsx`:
  - The input is labelled optional.
  - Creating with a pen name shows it trimmed on the detail page.
  - Leaving it empty, or entering only spaces, shows `—`.
  - The edit form can set it.
