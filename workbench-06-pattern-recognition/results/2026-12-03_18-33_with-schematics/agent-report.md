The Help page is live at `/help`, and the sidebar has a `Help` entry with the `CircleHelp` icon after Overview and Authors. `pnpm typecheck`, `pnpm lint` and `pnpm test:run` all pass (25 tests).

**How it was built:** the project has a ready-made code generator, `default:static-page`, for exactly this kind of page. I previewed what it would write, then ran it with your heading and paragraph. It changed two files:
- `src/routes/help.tsx` (new): the page, with the `h1` "Help" and your paragraph below it.
- `src/app/shell/app-sidebar.tsx`: the new sidebar entry.

**Test (written by hand, since the generator doesn't make one):** `src/app/help-page.test.tsx` has two checks. One loads `/help` and looks for the heading and the paragraph. The other starts on the Overview page, clicks the sidebar's Help link, and checks that it goes to `/help` and shows the page. I put the test outside `src/routes/` because files there are read as routes.

I didn't run `pnpm test:e2e` because you didn't ask for it, but the project's own definition of done in `AGENTS.md` includes it. There's no end-to-end test or accessibility scan for the Help page yet.
