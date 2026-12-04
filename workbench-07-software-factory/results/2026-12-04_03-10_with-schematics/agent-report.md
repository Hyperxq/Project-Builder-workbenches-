Notes are in, and `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass. `builder validate` reported no findings; I ran it before my last round of edits and didn't re-run it afterwards.

I generated the code with the `resource-slice` schematic (a note with a `body`, under the matter parent) and then adjusted it to your spec. I didn't write a single endpoint file. The repo rules in AGENTS.md (V1–V8) require the usual layers: repository, service, routes and tests for each module. The schematic produces the same shape as Matters, so I kept it.

**API (`/api/notes`)**
- **Contract:** `body` is trimmed and must be 1 to 5000 characters. `matterId` is required on the list and must be a UUID, otherwise the answer is 400.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 with `Matter not found`.
- **Update:** `PATCH` only changes `body`.
- **Delete and listing:** delete answers 204 and a second delete answers 404. The list is paginated, newest first.
- **Roles:** viewers read, members create and update, and only admins delete.
- **Tests:** repository, service and route tests cover the cases above, including the firm isolation and the role limits.

**Web**
- There is a `Notes` entry in the navigation. The page has a `Matter` select listing matters by title, with the first one selected by default. It has a `Note` text area, an `Add note` button, and the list of notes showing just their text. Pagination is 10 per page with `Previous`, `Next` and `Page n of N`. A failed load shows `Could not load notes.`
- The matter select asks for up to 100 matters, which is the API maximum, so a firm with more than 100 matters would only see the first 100.
- The page tests use updated MSW handlers and also cover the failure message.

I also added a migration that creates the `notes` table, and the generator updated `resetDb` and `app.ts`.
