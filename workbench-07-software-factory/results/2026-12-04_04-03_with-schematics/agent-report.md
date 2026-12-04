Documents now attach to matters, in the API and in the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings. I haven't run the app by hand. The only checks are the automated tests, and the API ones need Postgres.

I generated the base with the `default:resource-slice` schematic (parent `matter`, fields `title` and `url`). Its output was generic, so I changed it to match your spec:

- **Contracts:**
  - `title` is trimmed and must be 1 to 200 characters.
  - `url` must be an `http` or `https` URL of at most 2000 characters.
  - `matterId` is required on the list query. Without it, or if it isn't a UUID, the answer is 400.
  - `PATCH` accepts only `title` and `url`, and needs at least one of them. A body with only `matterId` gets a 400.
- **Matter check on create:** a `matterId` that isn't a matter of the same firm answers 404 with `Matter not found`.
- **Permissions:** viewers can only read, members can also create and update, and only admins can delete.
- **Web page:** it follows your spec.
  - The `Matter` select loads up to 100 matters and defaults to the first one.
  - The form has `Title`, `URL` and an `Add document` button.
  - Each document shows as `<title> - <url>`.
  - Pagination is 10 per page, with `Previous`, `Next` and `Page n of N`.
  - `Could not load documents.` appears on failure, and the nav has a `Documents` entry.
- **Tests:** repository, service, route and page tests are in. They cover the validation, the 404 and 400 cases, the role limits, the tenant isolation, and the list failure message in the web page.

If a firm has more than 100 matters, the select only shows the first 100. That seemed fine for a demo.
