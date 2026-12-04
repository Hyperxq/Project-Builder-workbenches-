Deadlines now exist end to end: the `/api/deadlines` endpoints, the `Deadlines` page and nav entry, and tests. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `resource-slice` schematic with `matter` as the parent. It produced the migration, repository, service, routes, contracts, web feature, mocks and tests. I then changed these parts, because the schematic's defaults didn't match your spec:
- **List:** `matterId` is now required and must be a UUID, otherwise the answer is 400. Sorting is by `dueDate`, then creation time.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 with `Matter not found`.
- **Update:** `matterId` can't be changed. A patch with no `title` or `dueDate` answers 400.
- **Web:** the page now has a `Matter` select with the first matter selected by default, and a `Due date` date input. The `Add deadline` button replaces the schematic's `Create deadline`. Each row reads like `File reply - due 3/7/2026`.

I added a `createMatter` helper to `test/helpers.ts`. The API tests cover the matter check, validation, sort order, the role limits and the cross-firm case. The page test covers listing, pagination, switching matter, adding a deadline and the load error.

The schematic's migration has no foreign key from `deadlines.matter_id` to `matters`. The "matter exists in this firm" check lives in the service. I left the migration as generated.
