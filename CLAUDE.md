# Department of Death repository guide

[AGENTS.md](AGENTS.md) references this file. Keep shared project guidance here. The game is a browser-only TypeScript application with a hand-written DOM view, Vite builds, Bun tests and Biome checks.

Start with the [README](README.md) for play and setup, [progression guide](docs/progression.md) for implemented rules, and [PRD](PRD.md) for product intent, delivery history and [acceptance scenarios](PRD.md#10-acceptance-and-playtesting). The campaign ends in a replayable hearing. The expansions are optional, and the three experimental offices are playable.

## Run and verify

Use the repository root. CI pins Bun 1.4.5 and Node.js 24.18.0. Local checks also use Git, Make, ImageMagick, pre-commit and actionlint. Install dependencies with `bun install --frozen-lockfile`, install hooks with `pre-commit install` and install Chromium with `bunx playwright install chromium`.

| Task | Command |
| --- | --- |
| Start Vite on [port 4319](http://127.0.0.1:4319/) | `make dev` or `make dev-start` |
| Stop or restart this checkout’s server | `make dev-stop` or `make dev-restart` |
| Run a focused test | `bun test tests/intake.test.ts` or `bun test -t "amendments" tests/` |
| Format just the files changed | `bunx biome format --write src/game.ts` with the relevant paths |
| Check whitespace, format, lint, types, images and unit tests | `make checkall` |
| Add the production build and all pre-commit hooks | `make checkall-ci` |
| Run browser playthroughs with Vite already serving this checkout | `make browser` in another terminal |
| Build the static site | `make build` |

The [Makefile](Makefile) runs browser checks separately from both checkall targets. `tests/browser.ts` uses the running dev server. Most other browser scripts serve the built `dist/` files through Playwright request interception. Rebuild before running one of those scripts directly, for example `make build && bun tests/keyboard-browser.ts`. Captures go to ignored `.local/`. Use isolated browser contexts and seeded fixtures so tests cannot overwrite a player’s save.

## Cloud saves

[cloud.ts](src/cloud.ts) connects Shift to [@paulrobello/game-saves](https://github.com/paulrobello/par-game-saves). Pin a reviewed Git commit in package.json and bun.lock. The Pages workflow passes public repository variables `GAME_SAVES_ORIGIN` and `GAME_SAVES_DB` to Vite with a `VITE_` prefix. Without both, `setupCloud` returns no controller and the game runs locally with no login UI. A local `make dev` has neither, so the panel is absent by design. Never put tokens or Google secrets in Vite variables.

Keep the server origin allowlist and the database email allowlist separate. The owner preview uses Google cookie mode on same-site HTTPS origins. The database requires owner-scoped rows and a unique user/game index. Guests never initiate a sync. Save locally before syncing, ignore wall-clock time in comparisons and restore under the focused tab lock. Run `make cloud-browser` to test two isolated devices with mocked network responses. It builds with placeholder `VITE_` values and never contacts the production server. Passing it does not replace the pending owner checks: Google consent for the first upload and a live save round trip on desktop and mobile.

## Screenshot gallery

[The gallery](https://death.pardev.net/gallery/) builds from [gallery/index.html](gallery/index.html) as a separate Vite entry. [gallery.ts](src/gallery.ts) defines the captions and shareable URL fragments. Keep its IDs in sync with the [capture script](scripts/gallery.ts). The gallery never starts the game or opens the player's save.

Run `make gallery` to capture seeded desktop and mobile sessions in Chromium. Review `docs/intake.png`, the JPEGs in `public/screenshots/` and their WebP thumbnails before committing. Keep both README image URLs on raw.githubusercontent.com. Run `make build && bun tests/gallery-browser.ts` to check the refreshed site locally and `bun tests/gallery-browser.ts --live` after Pages deploys.

The test target checks that the README retains the raw `main/docs/intake.png` image link and runs `identify` on both documentation images. `make icons` needs librsvg and ImageMagick 7. `make social` uses Chromium and ImageMagick 7. Commit the generated assets when intentionally changing them.

## Where changes belong

| Concern | Source and responsibility |
| --- | --- |
| State and economy | [game.ts](src/game.ts) owns `State`, `fresh`, `model`, rates, focused settlement, shared purchases, promotions and restructuring. Room modules implement their own decisions. |
| Runtime | [main.ts](src/main.ts) owns the mutable save, Web Lock, focus lifecycle, 25 ms tick and action handlers. [contract.ts](src/contract.ts) defines what views can read and request. |
| Rendering | [view.ts](src/view.ts) mounts the desk, directory and dialogs. Room views render from `Model` and dispatch `Actions`. Keep previews separate from committed state. |
| Navigation | [cutaway.ts](src/cutaway.ts) builds the illustrated lift from the directory. [hosts.ts](src/hosts.ts) supplies callbacks. [wayfinding.ts](src/wayfinding.ts) maps branches to rooms and lists pending work. [chart.ts](src/chart.ts) handles pan, zoom and focus. |
| Cases | [cases.ts](src/cases.ts) generates seeded files and inserts animal visitors. [appeals.ts](src/appeals.ts), [lives.ts](src/lives.ts) and [linked.ts](src/linked.ts) track exceptional encounters. Preserve archive order and prior-file links. |
| Accounts and endings | [accounting.ts](src/accounting.ts) separates drafts from filed budgets. [unlisted.ts](src/unlisted.ts) checks both evidence paths. [executive.ts](src/executive.ts) handles reversible policies and collectible endings. |
| Audio | [music.ts](src/music.ts) owns soundtrack playback. [audio.ts](src/audio.ts) handles samples and procedural room cues. [ambience.ts](src/ambience.ts) provides expansion loops. See [effects](docs/audio.md) and [recording provenance](docs/music.md). |
| Installation and updates | [install.ts](src/install.ts) handles installation. [version.ts](src/version.ts) checks the manifest emitted by [vite.config.ts](vite.config.ts) and saves before reloading. |

## Rules to preserve

- **One wallet.** Settle elapsed production at the old rate before changing it. Credit each award to one source and the wallet exactly once. Purchases reduce the wallet alone. Mailroom income is already included in automatic earnings. Keep fractional amounts internally.
- **Access and activation differ.** The 26 Intake nodes live in [skills.json](src/skills.json). Other branches come from room modules and the shared catalog in `game.ts`. Expose a room’s nodes when it opens. Gate purchases on participation, prerequisites, level caps and funds. A joint skill has one ID, one debit and one ownership record. Keep path purchases atomic.
- **One owner.** The save slot and Web Lock share the key `department-of-death.intake.v1`. Only the active, visible, focused owner advances play. Resume with no catch-up. A direct press can consume a time or hold bonus. Repeat and subsequent held ticks cannot. The rolling desk rate is transient.
- **Three different transitions.** Add serializable defaults in `fresh()` and fallback values in the restore path in `main.ts`. Decide what `reset()` retains and clears. Confirmed New game writes a replacement save before swapping state and retains uniform, sound and music preferences. Test old saves, restructuring and starting over separately.

## Internal interfaces

These helpers are internal to the app, not a public API. The contracts below match `src/game.ts`, `src/cloud.ts` and `src/main.ts`.

| Function | Contract |
| --- | --- |
| `fresh(time)` | Returns a new default `State` with a random `caseSeed`, so two calls differ. `time` is the last-settlement timestamp in epoch milliseconds, normally `Date.now()`. `settle` pays out `now - state.time` milliseconds. `fresh(0)` is the shape template for restore and cloud validation, and cloud uploads send `time: 0` so wall-clock time never decides a comparison. It does not write storage. |
| `buy(state, id)` | Mutates `state` in place and returns `true` after one wallet debit and one level gained. Returns `false` with no change when the skill is unknown, unavailable, at its level cap, missing a prerequisite or unaffordable. It does not settle elapsed production, save or sync. The caller `change()` in `main.ts` settles first, then draws, saves and syncs only on `true`. `buyPath` is the atomic multi-skill variant. |
| `validState(value)` | Pure type guard. It never mutates, repairs or persists. It returns `true` only when the value is free of unsafe keys and strings, has every key and type of `fresh(0)`, has consistent ownership, counters and ids, and `model()` can derive a title without throwing. Call it after defaults are filled in, because a missing section fails. |
| `setupCloud(slot, active, local, apply)` | Returns `undefined` when `VITE_GAME_SAVES_ORIGIN` or `VITE_GAME_SAVES_DB` is empty, or when `window.localStorage` throws. Otherwise returns the controller `{ panel, act, sync, flush, connected }`, so callers use `cloud?.sync()`. `active()` must be true for commands and the 30 second poll to run, and `main.ts` passes `active && writable`. `apply` receives only a state that passed `validState`. Before calling it, `setupCloud` copies the current local state to `<slot>.recovery`. The link record lives at `<slot>.link`, schema version 1. |

**Restore sequence.** `start()` in `main.ts` parses the raw save, fills missing fields with the old-save defaults, runs `backfill(restored, fresh(0))` and then `validState`. A throw at any step leaves the stored save untouched, sets `writable = false` and shows a notice. `main.ts` passes `active && writable` to `setupCloud`, so cloud commands and polling stay off. Confirmed New game copies the unreadable text to `<slot>.damaged` before writing the replacement. Add every new `State` field to `fresh()` and to the defaults, or old saves will fail validation.

## Adding a department

1. Define the room state, legal actions, one-time rewards and skill definitions. Add focused tests for duplicate actions, previews and restoration.
2. Wire state, income reporting, unlock and activation checks, skill paths and resets in `game.ts`. Update the contract, controller, old-save defaults and any focused timers.
3. Add the room view, elevator stop, host, chart placement, desk neighbors, department jump and soundtrack routing. Keep the desk layout stable on purchase and the first touch a preview. Verify focus, reduced motion and narrow layouts.
4. Register the playthrough in `make browser`. Check the chart’s outer bounds in [funding-browser.ts](tests/funding-browser.ts) if column count changes. Update the progression guide, PRD and README together.

## Release

[CI and Pages](.github/workflows/pages.yml) runs lint, typecheck, test and build on Ubuntu 24.04. Only a successful main-branch run can publish to [the live game](https://death.pardev.net/). Use that workflow for deployment. Compare the deployed [version manifest](https://death.pardev.net/version.json) with the intended commit. Production builds use `GITHUB_SHA` or the checkout’s Git HEAD when available.

## Release recovery

The local slot key is `department-of-death.intake.v1` and the cloud record version is `1`. Neither has changed, and neither is bumped when a `State` field is added. A build from `ce27c56` onward rejects any save that lacks a key present in its own `fresh(0)`, so rolling forward from an older build is safe only because restore fills defaults first. Extra keys from a newer save are accepted. Rolling back to a build with no validation (`d4c476c`) loads whatever the newer build wrote.

| Revision | Save compatibility | Status |
| --- | --- | --- |
| `d4c476c` | Restore fills defaults and accepts the save without structural validation. | Last revision confirmed live: the [version manifest](https://death.pardev.net/version.json) returned this id on 2026-12-14. |
| Achievement ledger (after `964eec5`) | Optional `previousSkills` holds skill ids from prior shifts. Missing means none. Older builds can read the save but do not record additional skill history on reset. | Local only. Last confirmed live: `d4c476c`. |
| `ce27c56` | Same format. Restore runs `validState` and rejects an invalid local or cloud save. The stored local save is left as is. | Not deployed when last checked. |

Update this table in the same change that alters a `State` field, `validState` or a restore default. Record the revision, whether older builds can read the new saves and the deployed manifest id.

To roll back:

1. Compare the live manifest id with the revision you believe is deployed. If they differ, treat the live revision as unknown and stop.
2. From this table, pick the newest revision that can read saves written by the bad release. If the bad release changed a field's type or meaning, even an older build that accepts the save may misread it. Test with a save written by the bad release before choosing.
3. Revert on `main` with `git revert`, so CI and Pages publish the rollback. Never publish a local build.
4. Wait for the successful main-branch run, then confirm the deployed manifest id equals the reverted commit.
5. Run `bun tests/gallery-browser.ts --live` for the site. Then open the game in a profile that holds a save from the bad release. Confirm that it resumes and shows no “Saved game could not be read” notice.
6. Record the rollback in the table above.

Outstanding owner checks, not covered by any automated gate: Google consent for the first cloud upload, one live cloud round trip on desktop and mobile, the buy cue level in [the audio notes](docs/audio.md#runtime-measurements) and listening feedback on the [soundtrack](docs/music.md).
