To-dos are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, and `builder validate` reports no findings. I didn't try the new page in a browser.

I started from the `resource-slice` schematic (parent `matter`) and then adapted its output to your spec. The generated code differed from the spec in several places, which I changed:

- **`done` and the list:**
  - `done` is a non-null boolean that defaults to `false`.
  - `matterId` is required on the list, and `done=true|false` filters it.
  - The order is pending first, then oldest first.
- **Matters and assignees:**
  - The matter can't be changed on a PATCH.
  - A create checks that the matter belongs to the firm and answers 404 `Matter not found` if not.
  - A create or PATCH checks that `assigneeId` is a user of the firm and answers 404 `Assignee not found` if not.
  - On create, nothing is written when either check fails.
- **Roles:** viewers can read, members can also create and update, and only admins can delete.
- **Web page:**
  - The nav entry and heading read `To-dos`.
  - A `Matter` select lists the matters by title, with the first one selected.
  - A `Title` field and an `Add to-do` button add a to-do, and each item in the list is a checkbox that saves `done` when toggled.
  - The list shows 10 per page with `Previous`, `Next` and `Page <n> of <total pages>`.
  - It shows `Could not load to-dos.` on failure.

The matter select loads up to 100 matters, so a firm with more than 100 would not see the rest.

I added a `createMatter` test helper in `test/helpers.ts`. I rewrote the repository, service, route and page tests to cover the new rules.

The migration is `20261209000001_create_todos.ts`.
