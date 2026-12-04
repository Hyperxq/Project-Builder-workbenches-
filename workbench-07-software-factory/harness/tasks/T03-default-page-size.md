Twenty rows per page is too few for most lists. Change the default page size of the API lists from 20 to 25: when a request does not send `pageSize`, the response has `pageSize: 25` and up to 25 items. The maximum stays 100, and an explicit `pageSize` keeps working as before. This applies to every list endpoint. The web app already asks for explicit sizes and does not change.

Add a test for the new default. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
