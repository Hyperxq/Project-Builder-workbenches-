Authors now have an optional **Birth year** field (`birthYear`). `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (40 tests). I didn't run the e2e suite.

**How it was built:** the workspace already had a reviewed generator for exactly this, `default:author-field`. I ran it as a number field with the 1000–2100 rule. It added:
- **The rule:** whole number from 1000 to 2100, otherwise `Must be a year from 1000 to 2100`.
- **The forms:** a `Birth year` number input marked `(optional)` on create and edit. An empty input saves the author without it.
- **The mock API:** stores the value on create and on update.
- **The detail page:** a `Birth year` row, showing `—` when it isn't set.

**What I added by hand:** the generated mock stored whatever value it was sent as-is. I changed it so it:
- stores the year as a number, including when it arrives as a string like `"1951"`;
- treats `null` or an empty value as "not set";
- rejects an out-of-range or non-whole year with a 400, matching how the rest of the API handles bad input.

I also moved the repeated error message into a single constant in `author.ts`.

**Tests:**
- **Mock API:** stores the year as a number on create and update, leaves it unset when absent, clears it with `null`, and returns 400 for `999`, `2101`, `1990.5` and `"abc"`.
- **Forms:** the input is a number input marked optional; `999`, `2101`, `1990.5` and `2200` show the error; create with and without a year shows the year or `—` on the detail page; edit saves a year.

**Two things to know:**
- **Clearing doesn't work on the edit form:** if an author already has a birth year and you empty the input and save, the old year stays. The form leaves the field out of the request, so the update keeps the existing value. Website has the same limitation today. Fixing it means having the edit form send `null` for a cleared field (the mock now accepts that); I can do that if you want.
- **Generator gap:** the generated mock code didn't validate or convert the value, which is why I added that by hand. Whoever maintains `author-field` may want it built in for number fields.
