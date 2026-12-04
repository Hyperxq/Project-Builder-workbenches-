To-dos are now in place for matters: the `/api/todos` endpoints and a `To-dos` page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I started from the `default:resource-slice` schematic with a matter parent and fixed up what it generated. The fixes follow.

**API**
- **Migration:** the new table links `matter_id` and `assignee_id` to matters and users. `done` defaults to false.
- **Matter and assignee checks:** create answers 404 `Matter not found` for a matter outside the firm. It answers 404 `Assignee not found` for an assignee who isn't a firm member, and nothing is created. PATCH applies the same assignee rule. The matter cannot change.
- **List:** `matterId` is required and must be a UUID. `done` accepts only `true` or `false`, and any other value answers 400. The ordering is pending first, then oldest first.
- **No `GET /api/todos/:id`:** I removed it because the spec doesn't ask for it.

**Web**
- The page has the `To-dos` heading, the `Matter` select (first matter by default) and the `Title` field with `Add to-do`.
- Each to-do is a checkbox labelled with its title. Toggling it saves `done`.
- The list is paginated 10 per page, with `Previous`, `Next` and `Page <n> of <total pages>`, and shows `Could not load to-dos.` on failure.
- The `Matter` select loads at most 100 matters, which is the page-size limit.

I rewrote the generated repository, service and route tests, and the page tests, to cover these rules. I also edited the MSW handlers.
