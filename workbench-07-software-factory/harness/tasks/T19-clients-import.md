We are migrating clients from another system and have them as CSV. Add a bulk import.

`POST /api/clients/import` takes the JSON body `{ "csv": "<the CSV text>" }` (1 to 1000000 characters) and creates one client per valid row. It answers 200 with:

```json
{ "created": 2, "rejected": [ { "row": 3, "reason": "Invalid email" } ] }
```

- The first row is the header and must contain the columns `name` and `email`, and may contain `phone`, in any order (names are case-sensitive; spaces around them are ignored). Without `name` or `email` the answer is 400 with `{ "error": { "code": "validation_error", "message": "CSV header must include name and email" } }` and nothing is created.
- The text is standard CSV: cells may be wrapped in double quotes, with `""` for a quote inside and commas or line breaks allowed within quotes. Lines end with `\n` or `\r\n`. A leading byte order mark is ignored and blank lines are skipped.
- Each data row follows the same rules as `POST /api/clients` (name 1 to 200 characters, valid email, phone 1 to 50 characters; an empty phone cell means no phone). A row that breaks them is rejected and the other rows are still imported.
- `rejected` lists the rejected rows, in order. `row` is the line number in the text where the row starts, the header being line 1. `reason` is `Invalid name`, `Invalid email` or `Invalid phone` for the first field that fails (checked in that order), or `Wrong number of columns` when the row does not have as many cells as the header.
- More than 1000 data rows answer 400 with `validation_error` and nothing is created. If anything fails while saving, no client of the import is kept.
- It needs the same permission as creating a client: viewers get 403.

No change in the web app is needed.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
