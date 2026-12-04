Notes are in, with the API under `/api/notes` and a `Notes` page in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I used the `resource-slice` schematic with `matter` as the parent, then edited the generated code to match your spec. I did not use a single endpoint file. `AGENTS.md` and the V1–V8 rules require the contract, repository, service and routes layers, plus a test file for each. So it follows the same structure as Documents.

**Changes to the generated code:**
- **`body`:** it is trimmed and limited to 1–5000 characters. `PATCH` accepts only `body`, so a `matterId` in the patch is rejected with 400.
- **Matter check:** creating a note checks that the matter belongs to the same firm. Otherwise it answers 404 `Matter not found`.
- **Listing:** `matterId` is required and must be a UUID. Notes come back newest first.
- **Page:** a `Matter` select (first matter chosen by default), a `Note` text area with `Add note`, and `Previous`/`Next` with `Page <n> of <total pages>`. Each item shows only its text, and a failed load shows `Could not load notes.`.
- **Mock handlers and tests:** the MSW mock now filters notes by matter, and I added tests at each layer.

I also added a `GET /api/notes/:id` route, which the generator produced. It wasn't in your list, so say if you'd rather I remove it.

The tests I added cover the validation cases and the newest-first order. They also cover the other-firm 404 and the admin-only delete with a 404 on the second delete.
