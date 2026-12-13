# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Darkly comic 2D incremental game — stamp death certificates, collect souls, buy skills — for desktop and mobile browsers. No framework: hand-rolled DOM in TypeScript, bundled by Vite, tested with Bun, formatted/linted with Biome. Deploys automatically to GitHub Pages (death.pardev.net) when CI passes on `main`.

## Commands

Dev server: `make dev` → http://127.0.0.1:4319 (strict port; `make dev-stop` / `make dev-restart`).

| Command | Purpose |
| --- | --- |
| `make checkall` | Fast gate: git whitespace, pre-commit config, Biome format + lint, `tsc --noEmit`, unit tests |
| `make checkall-ci` | CI-parity gate: `checkall` + `make build` + `pre-commit run --all-files` (gitleaks, etc.) |
| `make test` | Unit tests (`bun test tests`) plus README and docs-image drift checks |
| `make build` | Production build into `dist/` |
| `make fmt` | Biome format in place |
| `make browser` | Playwright playthrough suite (builds first; requires the dev server already running on 4319) |
| `make icons` / `make social` | Regenerate PWA icons and share cards (librsvg + ImageMagick 7; results are checked in) |

- Single test file: `bun test tests/intake.test.ts`. Single test by name: `bun test -t "name pattern" tests/`.
- First browser test: `bunx playwright install chromium`. Browser-test screenshots land in `.local/` (gitignored).
- Toolchain: Bun 1.4.5, Node 24.18.0.

## Architecture

Flat `src/`, no framework. Three-layer split; `src/contract.ts` defines the boundary types (`Case`, `Skill`, `Model`, `Actions`, `Feedback`):

- **`src/game.ts` — pure logic, no DOM.** Everything operates on a serializable `State`. `rates()` is the single source of truth for manual/auto/fifth-stamp income; `settle()` converts elapsed wall-clock into auto income (offline caps/rates come from the F1–F3 perks); `reset()` is the prestige loop (shift packages → department unlocks → ×2 multipliers, keeps F4–F6).
- **`src/main.ts` — controller.** Owns the one mutable `State`, the localStorage save slot `department-of-death.intake.v1`, Web Locks-based single-tab ownership (the lock is named after the save slot), the 25 ms tick, hold/repeat cadence, and the visibility lifecycle (suspend on hide, resume + offline settle on show).
- **`src/view.ts` + `src/chart.ts` — render only.** `mount(Actions)` returns a `render(Model, Feedback)` function; the view never mutates game state. `chart.ts` is the pan/zoom org-chart surface (`bindChart`).

Skill tree is data-driven: `src/skills.json` (26 Intake nodes: id, name, requires, price, effect) plus the `upgrades` map in `game.ts` (per-id level cap and increment text). Price scales ×5 per level. `skills()` computes hover previews by cloning state and applying the hypothetical purchase path.

Certificates are deterministic procedural content: `certificate(index, caseSeed)` in `cases.ts` draws names (`names.ts`), causes, last words (`cases.ts` fixed files + `oddities.ts`), and animal guests with inline-SVG portraits (`animals.ts`, `people.ts`). Same index + seed always regenerates the same certificate.

Persistence and updates:

- One save slot holding plain `State` JSON — every field added to `State` must keep old saves loading (`main.ts` repairing a missing `caseSeed` is the pattern to follow).
- `stamp-rate.ts` keeps the rolling measured rate in memory only, so reloads and offline time cannot replay recent payouts.
- `version.ts` polls `version.json` (emitted by a Vite plugin; build id from `GITHUB_SHA` or git HEAD) and offers a guarded reload. `install.ts` manages the PWA install prompt.

`docs/progression.md` documents the full skill chart and reset rules; `docs/audio.md` records sound-effect provenance.

## Gotchas

- The `test` target greps the README and runs ImageMagick `identify` on `docs/` images, so README and docs-image edits are gated. Keep them in sync; CI runs the same checks.
- Deployment is CI-only: `.github/workflows/pages.yml` runs lint/typecheck/test/build on ubuntu-24.04 and publishes `dist/` to Pages on green `main`. Never publish manually.
- CI splits the gate into four separate jobs (lint, typecheck, test, build), so run `make checkall-ci` before claiming push-safe.
