Notes are in for matters: API, web page and tests. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I used the `default:resource-slice` generator rather than a single endpoint file. `AGENTS.md` requires the full set for every resource: a migration, a repository, a service, routes, tests, and the web files. The generator also records an audit row for each create, update and delete.

The generated code didn't match your spec, so I changed it:
- **Body limit:** the body is trimmed and limited to 1–5000 characters (the generator allowed 10000).
- **PATCH:** it only accepts `body`, not `matterId`.
- **List:** `GET /api/notes` requires a UUID `matterId` and answers 400 without one.
- **Create:** a `matterId` that isn't a matter of the same firm answers 404 with `Matter not found`.
- **Notes page:** I rewrote it to match your wording. It has the `Matter` select listing matters by title (the first one selected by default), the `Note` text area, the `Add note` button, and the list showing only each note's text. Pagination is 10 per page. The select loads matters with `pageSize` 100, which is the API's maximum, so a firm with more than 100 matters won't see the rest.
- **Tests:** I adapted the generated tests to use real matters and added cases for the 404s, the blank body, a missing or malformed `matterId`, and a second delete answering 404. I also changed the web test and mock handlers to follow the new form.

The generator also added `GET /api/notes/:id`, which you didn't ask for, and I left it in.
