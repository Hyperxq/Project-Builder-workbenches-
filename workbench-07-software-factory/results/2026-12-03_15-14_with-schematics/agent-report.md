Notes are added to matters, in the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I generated the slice with the `default:resource-slice` schematic, which is why this isn't a single endpoint file. The repo's rules (V1 to V8 in `AGENTS.md`) require a repository, a service, routes and tests per resource. I then edited the generated code to match your spec:

- **Contract:** `body` is trimmed and limited to 1 to 5000 characters. `matterId` is required on list and must be a UUID, otherwise 400. Update accepts only `body`.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 `Matter not found`. This reuses the matters repository check, as Deadlines does.
- **List:** newest first, with the usual `page` and `pageSize`.
- **Update and delete:** an unknown or already-deleted note answers 404 `Note not found`. Delete is a soft delete and answers 204.
- **Roles:** viewers can read, members can also create and update, and only admins can delete.
- **Audit log:** each create, update and delete writes an audit row. The schematic adds this and you didn't ask for it.
- **Web:** the page is modelled on Deadlines. Its heading, `Matter` select, `Note` text area, `Add note` button, `Previous`/`Next` buttons, `Page <n> of <total pages>` text and `Could not load notes.` error message follow your spec. It lists 10 notes per page, each showing only its text. The `Notes` navigation entry and the MSW handlers are added too.
- **Tests:** repository, service and route tests, plus a `NotesPage` test.

The schematic also generated a `GET /api/notes/:id` endpoint that you didn't ask for. I kept it because the service tests and the hidden-from-other-firms check use it.
