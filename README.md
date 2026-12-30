# The Amazing Surprise

Screen 1 is the cover/countdown. Screen 2 is the server-gated relationship timeline. Screen 3 is a gated placeholder for a future sprint. The production release is fixed at `2027-01-01T00:00:00+08:00` (`Australia/Perth`).

## Local development

```sh
npm install
npm run dev
```

Vite serves the same server-only release checks used by the Vercel functions. To run the actual Vercel Serverless Functions locally, install the Vercel CLI and use:

```sh
npm run dev:vercel
```

## Test the release locally

1. Copy `.env.example` to `.env.local`.
2. Set `RELEASE_TEST_MODE=true` and set `RELEASE_TEST_AT` to an ISO timestamp with an offset, for example `2026-12-30T16:30:00+08:00`.
3. Set `ANNIVERSARY_GATE_SECRET` to a private random value for production deployments. The local development server has a development-only fallback.
4. Restart the development server after changing release variables. They are read by the server only and are not VITE-prefixed.

Use these timestamps to test the states:

- **Locked:** set `RELEASE_TEST_AT` several minutes in the future.
- **Almost released:** set it a few seconds in the future.
- **Exact release:** leave the page open until the countdown reaches zero. The square arrow enables after the next server check (within five seconds).
- **Unlocked now:** set it to a timestamp in the past, then restart the server.
- **Refresh / arrive after release:** while the test timestamp is in the past, refresh or open `/` in a new tab; the server reports it unlocked immediately.
- **Date check:** after release, click the square arrow, enter `2026-11-20`, and submit. A correct date grants a signed, HTTP-only verification cookie and sends the browser to Screen 2. An incorrect date shows a gentle retry message.
- **Screen 2 navigation:** after the date is verified, `/screen/2` loads the four milestone stories from the server. Each card opens its concise story; viewing the final milestone enables the bottom arrow. Viewed milestones persist for the current browser session, so returning to Screen 2 does not require replaying them.
- **Screen 3 destination:** after Screen 2 is complete, its square arrow checks `/api/screen-three` and opens `/screen/3`, which remains a temporary placeholder. No music player is included in this sprint.
- **Date check retry:** submit a date other than `2026-11-20` to see the retry message, then submit the correct date to continue.
- **Direct access while locked:** set a future timestamp, restart, then open `/screen/2` or `/anniversary`. The server refuses protected access and the app returns to the cover.
- **Direct Screen 2 access after release but before date verification:** `/api/screen-two` returns `401`; the app sends the visitor to the date check.

To restore the real schedule locally, set `RELEASE_TEST_MODE=false` in `.env.local` or remove that local file, then restart. `.env.local` is gitignored. The production functions only accept the fixed production timestamp; the test override is allowed only in development mode and is ignored in production.

The button state is based on the server's `unlocked` response. The countdown display interpolates between server syncs for smooth seconds and is clamped at zero. Screen 2 milestone data and the Screen 3 placeholder are returned only after both the server release check and the signed anniversary verification cookie. The expected anniversary date and milestone stories are stored in server-only code.
