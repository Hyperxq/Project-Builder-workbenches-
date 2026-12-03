Clients are in, with the API, the web page and the nav entry. `pnpm typecheck`, `pnpm lint` and `pnpm test` pass, and `builder validate` reports no findings.

I used the `default:resource-slice` schematic with fields `name:string,email:string,phone:string?`. It generated the migration, repository, service, routes, contracts, web feature, MSW handlers, nav entry and tests, all modelled on Matters. Permissions come from the same role setup, so viewers read, members create and update, and admins delete.

The generated code didn't match the spec in a few places, so I changed it by hand:
- **Email:** it only checked length. It now trims, caps at 200 characters and requires a valid address. The page's email input is `type="email"`.
- **Phone:** the maximum was 200 characters. It is now 50.
- **List rows:** they showed the name with the email and phone beside it. They now read `<name> (<email>)`.
- **Test and mock data:** it used `'Sample'` as an email. I replaced it with valid addresses and updated the page test to look for the new row text.

I added a route test covering email validation, phone length, trimming, clearing `phone` with `null`, and rejecting an empty `PATCH`.

The client data is also soft-deleted and tenant-scoped like Matters. Create, update and delete each write an audit row, as they do for Matters.
