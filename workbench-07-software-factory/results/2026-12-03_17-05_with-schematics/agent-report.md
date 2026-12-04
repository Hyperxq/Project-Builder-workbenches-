Deadlines are in, on the API and in the web app. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `builder validate` all pass.

I generated the base with the `default:resource-slice` schematic (`deadline`, `deadlines`, `title:string,dueDate:date`, parent `matter`). I then changed the output to match your spec.

**API**
- `GET /api/deadlines` returns 400 without a UUID `matterId`.
- It lists by `dueDate` ascending, then by creation time.
- `POST` returns 404 `Matter not found` if the matter doesn't exist for the firm, or has been deleted.
- `PATCH` accepts only `title` and `dueDate`. A body with only `matterId` or an empty body returns 400.
- The new migration also adds a foreign key from `deadlines.matter_id` to `matters.id`, plus an index on `tenant_id, matter_id, due_date`.
- `GET /api/deadlines/:id` also exists, because the generator creates it. You didn't ask for it.

**Web**
- A `Deadlines` nav entry.
- The page has a `Matter` select, a `Title` field, a date-type `Due date` field and an `Add deadline` button.
- Items read like `File reply - due 3/7/2026`.
- Pagination is 10 per page with `Previous`, `Next` and `Page n of m`.
- A failed load shows `Could not load deadlines.`
- The `Matter` select loads at most 100 matters, which is the API's maximum page size. A firm with more than 100 matters won't see the rest in the dropdown.

**Tests:** I rewrote the generated repository, service, route and page tests. They now cover ordering, the matter check, the 404 and 400 cases, role permissions, tenant isolation, the failure message and pagination.
