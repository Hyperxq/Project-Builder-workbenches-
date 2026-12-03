I've added Deadlines to matters, with the API and a web page. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass, including 26 new API tests and 5 new web tests. `builder validate` reports no findings.

**How I built it:** I started from the project's `default:resource-slice` generator, which sets up the database table, API, shared request/response definitions, web page, navigation entry and test stubs in the Matters pattern. Its output didn't match your spec in several places, so I changed these by hand:
- **Listing** requires a valid `matterId` (400 otherwise) and sorts by `dueDate`, then by creation time. The generated version sorted newest-created first and made `matterId` optional.
- **Creating** checks that the matter exists in the same firm and answers 404 `Matter not found` if not. The table also links each deadline to its matter at the database level.
- **Updating** can't change the matter. Any `matterId` (or other unknown field) in a PATCH answers 400 rather than being silently ignored, which is how Parties already works.
- **Web page:** the generated page had a free-text "Matter id" box, a plain text date field and a "Create deadline" button. I rebuilt it on the Documents page: a `Matter` select (first matter selected by default), a real date field, `Add deadline`, 10 per page, and entries shown as `File reply - due 3/7/2026`. The date is formatted from the `YYYY-MM-DD` text, so time zones can't shift the day.
- **Tests:** the generated API tests used made-up matter ids, which stopped working once matters had to exist. I rewrote them with real matters.

The tests cover:
- the sort order, including deadlines on the same date
- the viewer, member and admin permissions
- the title limits after trimming (1 to 200 characters)
- invalid dates such as `2026-13-40` and `2026-02-30`
- matters from another firm, and firms not seeing each other's deadlines
- the second delete answering 404
- the web page's matter switching, paging, adding a deadline and error message

**Beyond the spec:**
- There is also a `GET /api/deadlines/:id` endpoint for reading a single deadline, which comes from the Matters pattern.
- Creating, updating and deleting a deadline are recorded in the audit log, like other resources.
- Delete is a soft delete: the row stays in the database but is no longer listed.
- The web page shows `Could not add deadline.` if adding fails.

The web page only adds and lists deadlines; editing and deleting are available through the API only, as you specified.
