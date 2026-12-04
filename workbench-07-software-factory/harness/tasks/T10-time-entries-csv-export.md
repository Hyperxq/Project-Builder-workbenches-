Accounting wants the time entries of a matter in a spreadsheet. Add a CSV export.

`GET /api/time-entries/export?matterId=<id>` answers 200 with a CSV file:

- `Content-Type: text/csv; charset=utf-8` and `Content-Disposition: attachment; filename=time-entries-<matterId>.csv`.
- The first line is the header `workedOn,minutes,description`. After it comes one line per time entry of the matter, oldest `workedOn` first (when two share a day, the one created first comes first), with `workedOn` as `YYYY-MM-DD`, `minutes` as a number and the description.
- Every line, including the last one, ends with `\r\n`.
- A description that contains a comma, a double quote or a line break is wrapped in double quotes, and double quotes inside it are doubled. For example `Call, then "email"` is written `"Call, then ""email"""`.
- A matter with no entries answers just the header line.
- The export has all the entries of the matter, not a single page.

`matterId` is required and must be a UUID, otherwise 400. A matter that does not exist in the firm answers 404 with the usual JSON error and message `Matter not found`. Anyone who can read time entries can export them, viewers included. Each firm only exports its own data.

No change in the web app is needed.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
