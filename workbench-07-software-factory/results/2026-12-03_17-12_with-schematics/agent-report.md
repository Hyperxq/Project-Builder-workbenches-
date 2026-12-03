Notes are in place for matters, in the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I didn't use a single endpoint file. AGENTS.md rules V1–V8 require every resource to have a repository, service, routes, contract, migration and web feature with tests. I ran the `resource-slice` schematic (`--name=note --plural=notes --fields=body:text --parent=matter`) and adapted its output to your spec.

**API**
- **`GET /api/notes`:** lists a matter's notes newest first. It answers 400 without `matterId` or with a non-UUID one.
- **`POST /api/notes`:** answers 404 `Matter not found` when the matter isn't in the same firm.
- **Body:** 1–5000 characters after trimming. The schematic defaulted to 10000 and an optional `matterId`; I changed both.
- **`PATCH /api/notes/:id`:** only changes `body`. A `matterId` in the patch is ignored, and a patch with nothing else answers 400.
- **`DELETE /api/notes/:id`:** a soft delete, so the note stops being listed and a second delete answers 404.
- **Roles and firms:** viewers read, members create and update, only admins delete, and each firm only sees its own notes.
- **Extras:** there is also `GET /api/notes/:id`, which you didn't ask for. Creates, updates and deletes write audit rows, like the other resources.

**Web**
- **Nav and page:** the `Notes` nav entry opens a page headed `Notes`. It has a `Matter` select (first matter by default), a `Note` text area with an `Add note` button, and the list showing each note's text.
- **Paging and errors:** the list is 10 per page with `Previous`, `Next` and `Page n of N`. It shows `Could not load notes.` on failure.

Tests cover the repository, service, routes and the web page. The page tests use new MSW handlers in `mocks/handlers.ts`.
