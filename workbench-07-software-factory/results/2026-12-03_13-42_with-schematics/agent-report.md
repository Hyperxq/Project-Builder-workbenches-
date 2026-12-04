Clients are added to the API and the web app. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass: 48 API tests, 25 of them new for clients, and 5 web tests. `builder validate` reports no findings.

I created most of it with the workspace's `default:resource-slice` generator (`name=client`, `plural=clients`, `fields=name:string,email:string,phone:string?`). It produced:
- a new migration for the `clients` table
- the contracts, repository, service and routes, with the routes mounted at `/api/clients`
- the web api, query hooks and page, plus the `Clients` nav entry and the mock API handlers
- tests for each layer

Its output didn't fully match your spec, so I changed these by hand:
- **Validation:** the generator only had a plain text type, so email wasn't checked as an email address and phone allowed up to 200 characters. Email is now trimmed and must be a valid address of at most 200 characters, and phone is 1 to 50 characters after trimming. `phone` can be left out on create and stored as `null`; on `PATCH`, `phone: null` clears it.
- **List display:** each client now shows as `<name> (<email>)`, and the email field is an email input.
- **Test data:** the generated tests and mock data used `'Sample'` as the email, which the new validation rejects, so I replaced it with real addresses.
- **Extra tests** for the spec's specific rules:
  - members can create and update but not delete
  - the client's exact shape, phone stored as `null` and cleared with `null`
  - newest first and the default page size of 20
  - the 400 rules for name, email and phone, and for an empty `PATCH`
  - 404 with `Client not found` for unknown or deleted clients
  - on the page: the `Previous`/`Next` button states, the form clearing after create, and the loading and error messages

Two things you might trip over:
- **`builder validate` from the repo root** failed with "project-builder.json not found", even though the file is there. It worked when given the path: `builder validate --manifest /home/agent/repo`. The pipeline's own run may hit the same problem.
- **Parties is incomplete.** It's in the nav and the API, but it has no contract, migration-backed repository, service or tests, and its table isn't cleared between test runs. I left it alone because it's outside this change.
