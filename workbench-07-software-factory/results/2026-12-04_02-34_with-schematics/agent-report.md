Notes are added to matters, with the API under `/api/notes` and a `Notes` page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I didn't write a single endpoint file. AGENTS.md rules V1–V8 require the full slice for every resource: repository, service, routes, contracts, migration, web feature and tests. I ran the `resource-slice` schematic (`builder execute default:resource-slice`) with name `note`, plural `notes`, field `body:text` and parent `matter`. I then edited the generated code to match your spec.

- **API:**
  - **List:** `GET /api/notes` requires a UUID `matterId`, otherwise 400. It lists newest first, paginated.
  - **Create:** `POST /api/notes` answers 404 `Matter not found` for a matter that isn't in the same firm.
  - **Update:** `PATCH /api/notes/:id` changes only `body`.
  - **Body rules:** `body` is trimmed and must be 1 to 5000 characters.
  - **Delete:** `DELETE /api/notes/:id` is a soft delete, so a second delete answers 404.
  - **Access:** viewers can read, members can also create and update, and only admins can delete.
  - **Extra route:** the schematic also added `GET /api/notes/:id`, which you didn't ask for. I left it in.
- **Web:**
  - **Page:** the page has the `Matter` select (first matter selected by default, up to 100 matters), the `Note` text area with an `Add note` button, and the list showing only each note's text.
  - **Pagination:** it shows 10 notes per page, with `Previous`, `Next` and `Page <n> of <total pages>`.
  - **Errors:** it shows `Could not load notes.` on failure.
  - **Navigation:** `Notes` is in the navigation.
- **Tests:** I added repository, service, route and page tests. They cover the 400, 404 and 403 cases, newest-first ordering, tenant isolation and the web error state.
