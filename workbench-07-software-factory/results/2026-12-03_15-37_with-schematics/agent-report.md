Deadlines are in, and `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass.

I generated the base with the `default:resource-slice` schematic (a `deadline` resource under `matter`). I then changed the generated code to match your spec:

- **List:** `matterId` is required and must be a UUID, otherwise the answer is 400. Results are ordered by `dueDate`, then by creation time. They are paginated as usual.
- **Create:** the service checks that the matter belongs to the same firm. If it doesn't, the answer is 404 `Matter not found`.
- **Update:** `PATCH` accepts only `title` and `dueDate`, so the matter can't change. A body with only `matterId` or an empty body answers 400.
- **Delete:** `DELETE` is a soft delete. A second delete answers 404 `Deadline not found`.
- **Roles:** viewers can read, members can also create and update, and only admins can delete.
- **Migration:** the new migration is `20261203180001_create_deadlines.ts`.
- **Web page:** the Deadlines page has a `Matter` select that defaults to the first matter. It has a `Title` field, a `Due date` date field and an `Add deadline` button. The list shows `<title> - due M/D/YYYY` with 10 per page and Previous/Next buttons, and `Could not load deadlines.` appears on failure. I format the date from the string by hand so time zones can't shift it.
- **Tests:** the API has repository, service and route tests, covering ordering, validation, roles, 404s and tenant isolation. The web has a page test using the MSW handlers.

I left in the generated `GET /api/deadlines/:id` route, which you didn't ask for. I also left in the generated `matterId` filter in the web `fetchDeadlines` helper, now required.
