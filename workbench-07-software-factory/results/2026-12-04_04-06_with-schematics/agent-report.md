Deadlines are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the base with the `default:resource-slice` schematic (a `deadline` resource under `matter`, fields `title:string,dueDate:date`). Then I changed the parts that didn't match your spec:

- **List:** `matterId` is now required and must be a UUID, otherwise the answer is 400. Deadlines are ordered by `dueDate`, then by creation time, then by id.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 with `Matter not found`.
- **Update:** `matterId` can no longer be changed, so PATCH accepts only `title` and `dueDate`, at least one.
- **Web page:** copied from the Documents page. It has the `Matter` select, `Title` and `Due date` fields, an `Add deadline` button, and entries like `File reply - due 3/7/2026`. Pagination is 10 per page, with `Previous`, `Next` and `Page n of m`. It shows `Could not load deadlines.` on failure. The nav entry and mock handlers are in place.
- **Tests:** the repository, service, route and page tests come from the Documents tests adapted for dates. They cover date validation (`2026-13-40` is rejected), the ordering and the matter 404. They also cover the no-matter-change rule and the admin-only delete.

The page has no edit or delete controls, because you only asked for add and list. The API supports both.

The migration is `20261204070001_create_deadlines`, so run `pnpm db:migrate` before using it.
