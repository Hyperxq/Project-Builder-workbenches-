Notes are in, for both the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

**How it was built:** I used the `default:resource-slice` generator with `matter` as the parent and a single `body` field. I then edited the output to match your spec. That means it follows the same repository, service and route layout as Matters rather than being a single endpoint file. The generator creates that layout as part of the scaffold, and AGENTS.md rules V1 to V8 require it.

**API:**
- `GET /api/notes` answers 400 if `matterId` is missing or not a UUID.
- `POST /api/notes` answers 404 `Matter not found` when the matter belongs to another firm.
- `PATCH /api/notes/:id` only accepts `body`. The generated version also allowed changing `matterId`, and I took that out.
- The generator's default body limit of 10000 characters is now 5000.
- The generated `GET /api/notes/:id` is still there, even though you didn't ask for it.
- The new migration is `20261204080001_create_notes.ts`.

**Web app:**
- There is a `Notes` entry in the navigation.
- The page has the `Matter` select, which lists only the first 100 matters, with the first one selected.
- It also has the `Note` text area, the `Add note` button, the paginated list of note text and the `Could not load notes.` message.
- Changing the matter resets the list to page 1.
- The mock handlers filter notes by `matterId`.

**Tests:** I added tests for the matter check, the 400 on a missing or invalid `matterId`, the second delete answering 404, a blank body, and the web page's error state.
