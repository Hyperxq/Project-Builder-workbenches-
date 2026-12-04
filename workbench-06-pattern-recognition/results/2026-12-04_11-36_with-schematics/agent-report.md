Authors now have an optional **Pen name** field (`penName`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (59 tests). I didn't run the e2e suite (`pnpm test:e2e`), which AGENTS.md lists as a fourth gate.

I generated most of it with the project's `default:author-field` schematic, inputs `--key=penName --title="Pen name" --schema="z.string().trim().min(1)"`. I looked at its planned changes before running it, and they matched the spec. It changed four files:

- **Schema** (`author.ts`): `penName: z.string().trim().min(1).optional()`. A set value can't be empty, and the rule copies Country's.
- **Create/edit form** (`author-form.tsx`): a `Pen name (optional)` input. An empty or spaces-only entry is saved as not set.
- **Mock API** (`authors.mock.ts`): create and update both store `penName?.trim() || undefined`. The mock doesn't validate with Zod, so an empty `penName` is stored as not set rather than rejected with a 400.
- **Detail page** (`author-detail-page.tsx`): a `Pen name` row showing `—` when not set.

I wrote the tests by hand:

- **Mock API** (`authors.mock.spec.ts`): create and update both store a trimmed value, and treat empty or spaces-only as not set.
- **Forms and detail page** (`author-form.test.tsx`): the input is marked optional; creating with a pen name shows it trimmed on the detail page; leaving it blank shows `—`; a seeded author shows `—`; and saving from the edit form works.
