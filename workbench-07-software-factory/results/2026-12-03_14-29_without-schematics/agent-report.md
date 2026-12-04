Clients are now in the app, end to end. `pnpm typecheck`, `pnpm lint` and `pnpm test` all pass.

- **API:** `/api/clients` has the list, create, get, update and delete routes, built the same way as matters. Viewers can read, members can also create and update, and only admins can delete. Each firm only sees its own clients. A new migration, `20260201000001_create_clients.ts`, adds the table. I added `clients` to the tables `resetDb` truncates.
- **Contract:** `packages/contracts/src/clients.ts` holds the validation rules. The email is trimmed before it's checked as an email address. A missing `phone` is stored as `null`, and `phone: null` on update clears it.
- **Web:** There's a `Clients` entry in the navigation. The page has the form, the `<name> (<email>)` list, `Previous`/`Next` with `Page <n> of <total pages>`, and the loading and error messages. If you leave `Phone` blank, the form doesn't send a phone at all.
- **Tests:** The API has repository, service and route tests, and the web has `ClientsPage.test.tsx` with MSW handlers for clients. Together they cover roles, validation, tenant isolation, pagination, the 404 message, and the loading and error states.

The page can only list and create clients. The API supports update and delete, but you didn't ask for them in the web app, so I left them out.
