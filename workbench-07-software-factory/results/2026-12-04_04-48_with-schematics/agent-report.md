Parties now have an optional `notes` field. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and so does `builder validate`. I didn't run a schematic; I made the change by hand.

- **Storage:** a new migration, `20261207000000_add_parties_notes.ts`, adds a nullable `notes` column. Existing parties get `null`.
- **Contract:** `PartyNotesSchema` is a string trimmed to 1–2000 characters. `Party` has `notes: string | null`. `UpdatePartyInput` accepts `notes`, and `notes: null` clears it.
- **API:**
  - `POST /api/parties` takes an optional `notes` and stores `null` when it's missing.
  - `PATCH /api/parties/:id` takes `notes`.
  - Empty, whitespace-only or over-2000-character notes answer 400 in the usual error format.
  - Every returned party includes `notes`.
- **Web:** I added an optional `notes` to the local `Party` type in `PartiesPage.tsx` and changed nothing else there.
- **Tests:**
  - A repository test sets and clears notes.
  - Route tests cover setting and clearing notes through PATCH, and trimming.
  - Route tests also cover rejecting empty, whitespace-only and too-long notes on both POST and PATCH. They check that nothing was created and the existing notes are unchanged.

Not done: I didn't add a service-level test, since the service only passes the input through. I also didn't add a test that a party created without `notes` comes back with `notes: null`, except in the PATCH test, where a party created without notes is checked for `null`.
