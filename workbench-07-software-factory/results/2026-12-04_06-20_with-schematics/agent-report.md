Notes are added to matters, with the API under `/api/notes` and a `Notes` page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I didn't do it as a single endpoint file. `AGENTS.md` requires every resource to follow the Matters layout: contract, migration, repository, service, routes, three API test files and a web feature with its test. I generated that with the `resource-slice` schematic and then adjusted it to your spec.

**Changes to the generated code**
- **Create:** `POST` checks that the matter belongs to the same firm and answers 404 `Matter not found` otherwise.
- **Update:** `PATCH` only changes `body`.
- **List:** `GET` requires a UUID `matterId` and answers 400 without one.
- **Body limit:** body is 1 to 5000 characters after trimming.
- **Web page:** the page has the `Matter` select, a `Note` text area and `Add note` button, a list showing only each note's text, `Previous`/`Next` with `Page <n> of <total pages>`, and the `Could not load notes.` error.

**Tests**
- **API:** they cover matter ownership, the 400 and 404 cases, viewers and members being refused delete, a second delete answering 404, and firm isolation.
- **Web:** they cover the list, pagination, adding a note and the load error.

The `notes` table has no foreign key on `matter_id`. The "Matter not found" rule is enforced in the service instead, the same way the other matter-owned resources do it.
