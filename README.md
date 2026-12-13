# Department of Death

**Death is a team effort.**

Gary hands you a rubber stamp and an unpaid internship. The queue stretches through a giant mouth and disappears into the dark. Your first case is Harold Jenkins. He replied all.

![Gary presents Harold’s death certificate beside the automation tree](docs/department-of-death.png)

## The game

A 2D incremental browser clicker. Stamp certificates, earn souls and spend them on a massive branching skill tree. The main desk shows the branch you’re working on. Open the full organizational chart to plan a route across departments.

The player can specialize in stronger manual stamps, automatic processing or a mix. An early auto-stamp keeps the queue moving between clicks. Later, entire departments run unattended. Active clicks should still feel worthwhile. Hiring an intern is an upgrade, never the start of a staffing spreadsheet.

See the [organizational chart and progression economy](docs/progression.md) for the opening 24 upgrades, payouts, reset rules and simulated routes.

## Art and writing

Follow the 1960s government safety poster above. Keep the heavy black outlines, turquoise office, yellow paperwork and big red stamp. Reserve halftone wear for illustrations and backgrounds so names, prices and rates stay legible. Gary stays cheerful as the consequences get worse.

Write adult dark comedy in the calm voice of a civil servant. Use profanity sparingly. Let the player discover jokes in certificates, office notices and upgrade descriptions.

> Please stop dying twice. It affects our figures.

## Sound

Use ElevenLabs for effects. Prioritize the stamp before any other sound. Pair a short wooden knock with rubber compression, paper movement and a quieter release. Vary takes and keep the impact immediate. Give menu actions their own lighter clicks. Keep automation quiet enough to hear each manual hit.

Listen to single clicks, rapid bursts and sustained play with automation running. The stamp should stay distinct without overlapping tails, shrill repetition or a jump in volume.

Use Suno for cheerful instructional-film music with pizzicato strings, dry brass and an occasional unsettling turn. Leave space for the stamp.

## Play Intake locally

Install Bun, Git, ImageMagick and pre-commit. Run `bun install --frozen-lockfile`, then `make dev` and open [the desk](http://127.0.0.1:4319/). Use the same browser and origin to keep the save. For an independent shift, use a separate browser profile. The planned public destination is GitHub Pages at `death.pardev.net`.

Click the stamp or hold Space. Buying Auto-Stamp unlocks Repeat, which keeps stamping while focused. Hover or focus a skill to preview its effect and price. Click or tap an eligible skill to buy it immediately. File Probationary Ink for 10 souls, then choose a stronger stamp or an intern. The full chart shows which forms to file for each goal. Open the shift report to check progress toward 250,000 gross souls. Restructuring is optional.

The first desk includes 24 upgrades, local saves, capped offline income, two permanent department bonuses and [ElevenLabs sounds](docs/audio.md). The [Suno music prompts](docs/suno.md) are ready for owner generation. Music and the rest of the departments are pending.

Run `make checkall` for source checks, type checking and economy tests. `make checkall-ci` also builds the static game in `dist/` and runs pre-commit scans. With the server running and Playwright Chromium installed, `make browser` exercises an isolated shift and saves screenshots in `.local/`. Use `make dev-stop` to stop this checkout's server.
