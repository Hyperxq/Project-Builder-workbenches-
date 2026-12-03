The partners want a dashboard with the state of the firm. Add `GET /api/dashboard`, which answers 200 with:

```json
{ "matters": { "open": 3, "closed": 5 }, "hoursThisMonth": 12.5 }
```

- `matters.open` and `matters.closed` count the firm's matters by status. Both are always present, `0` when there are none. Deleted matters are not counted.
- `hoursThisMonth` is the total of `minutes` of the firm's time entries whose `workedOn` falls in the current calendar month (UTC), divided by 60 and rounded to two decimals. Entries from other months and deleted entries are not counted. It is `0` when there are none.
- Only the data of the requesting firm is counted.
- Anyone who can read the firm's data can see it, viewers included. Without credentials the answer is 401, and a user who does not belong to the firm gets 403.

No change in the web app is needed.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
