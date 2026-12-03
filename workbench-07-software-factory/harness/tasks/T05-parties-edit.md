People involved in a matter sometimes change their details, and today the only fix is to delete the party and add it again. Let users edit a party.

`PATCH /api/parties/:id` changes any of `name`, `role`, `email` and `phone`, at least one of them (`phone: null` clears it). The fields follow the same rules as when a party is added: `name` is 1 to 200 characters after trimming, `role` is one of `client`, `opposing`, `witness`, `counsel` and `other`, `email` is a valid email address of at most 200 characters, and `phone` is 1 to 50 characters after trimming. It answers 200 with the updated party, in the same shape the other party endpoints use. The matter of a party cannot change.

An invalid body answers 400, and an unknown party, or one of another firm, answers 404 with message `Party not found`, both in the usual error format. Members and admins can edit a party; viewers get 403.

No change in the web app is needed beyond keeping it working.

Add tests. When you are done, `pnpm typecheck`, `pnpm lint` and `pnpm test` pass.
