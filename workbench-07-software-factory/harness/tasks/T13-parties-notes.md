Lawyers want to jot down a short note on each party, for example how to reach the person. Add an optional `notes` text to parties.

- A party has `notes`: a string of 1 to 2000 characters after trimming, or `null` when there is none. Every party the API returns includes it, `null` for the parties that existed before this change.
- `POST /api/parties` accepts an optional `notes`; a missing `notes` is stored as `null`. `PATCH /api/parties/:id` accepts `notes` too, and `notes: null` clears it.
- A `notes` that is empty, only spaces or longer than 2000 characters answers 400 in the usual error format, and nothing is created or changed.

No change in the web app is needed beyond keeping it working.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
