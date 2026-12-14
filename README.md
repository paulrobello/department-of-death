# Department of Death

**Death is a team effort.** Stamp death certificates, collect souls and automate the afterlife in a darkly comic 2D incremental game for desktop and mobile browsers.

**[Play Department of Death](https://death.pardev.net/)**

[![Gary at the Intake desk with a death certificate and the first seven upgrades](https://raw.githubusercontent.com/paulrobello/department-of-death/main/docs/intake.png)](https://death.pardev.net/)

[![CI and Pages](https://github.com/paulrobello/department-of-death/actions/workflows/pages.yml/badge.svg?branch=main)](https://github.com/paulrobello/department-of-death/actions/workflows/pages.yml)
[![Play online](https://img.shields.io/badge/play-death.pardev.net-006239)](https://death.pardev.net/)
![Platform](https://img.shields.io/badge/platform-desktop%20%7C%20mobile-blue)
![Built with](https://img.shields.io/badge/built%20with-TypeScript%20%7C%20Vite%20%7C%20Bun-orange)
[![License MIT](https://img.shields.io/badge/license-MIT-green)](https://github.com/paulrobello/department-of-death/blob/main/LICENSE)

## Table of Contents

* [About](#about)
* [Features](#features)
* [How to Play](#how-to-play)
* [Controls](#controls)
* [Installation and Updates](#installation-and-updates)
* [Saving Progress](#saving-progress)
* [Development](#development)
* [Deployment](#deployment)
* [License](#license)

## About

Gary hands you a rubber stamp and an unpaid internship. Your first case is Harold Jenkins. He replied all.

The Department has a backlog that stretches through a giant mouth and disappears into the dark. Your job is to clear it. Gary would also appreciate it if people stopped dying twice. It affects the figures.

[!["Buy Me A Coffee"](https://www.buymeacoffee.com/assets/img/custom_images/orange_img.png)](https://buymeacoffee.com/probello3)

## Features

* **26 Intake skills** including 18 production upgrades with three or five levels. Each level costs five times the previous price. Level one opens the next branch.
* **Appeals** opens at 1,000 gross souls. Ride the elevator to Floor 4 and rule on a free petition to unlock two local skills and one shared skill. Spend the same souls at either desk.
* **An interactive org chart** highlights prerequisites for a pinned goal. Buy the whole path at the listed price once every required room is active.
* **977,628 name combinations and 2,496 causes of death** after Harold’s opening case. Occasional animal guests file their own paperwork. Look up portraits and last words in the paged archive at 1,000 gross souls.
* **Mailroom** opens on B1 at 10,000 gross souls. Fill the gap with a belt, test the route, then apply it. Route a second stream to the teal bin with a splitter. Four belts are included. Apply charges souls only for extra components, which you can reuse. The last working route keeps earning while you edit.
* **Personnel** opens on Floor 3 after spending a Severance Package in Shift. Assign Mabel for free, hire specialists and preview each move before confirming. The first assignment opens training.
* **Records** opens on Floor 2 for one Severance Package. Connect evidence in three investigations, collect the Vane ledger and use your findings in Appeals.
* **Reincarnation** opens with either department. Discover 96 recipes, pass on traits and meet returning souls at Intake.
* **Field Operations** opens at Senior Reaper. Investigate three locations yourself or dispatch teams while you work elsewhere in the building.
* **Maintenance** opens at Acting Supervisor. Repair a demonstration rig and the lift, then connect training with Field Operations to shorten trips.
* **Hell** opens with either department. Trade seats for service windows and match complaints for joint hearings.
* **The missing stop** can be investigated through Records or a combination of Appeals and Maintenance. Keep the evidence through restructuring.
* **Public Relations** opens at Senior Reaper. Draft and publish a response to each scandal, then follow the fallout.
* **Temporal Affairs** records up to a minute of automatic earnings for a once-per-shift stamp bonus.
* **Parallel Offices** lets you preview and swap alternate Personnel rosters.
* **Entropy** lets you retire and restore machines, trading manual and automatic output.
* **Heaven** opens with either department. Allocate scarce amenities to match residents’ preferences before you welcome them.
* **IT** opens at Senior Reaper. Compare express and delayed processing, connect event rules, pause Repeat for special files and bank a manual stamp bonus with Hell.
* **Legal** opens at Senior Reaper. Match three groups of claims to three settlement arguments. Earn 150 extra souls for the best combination and connect Legal with Accounting through Court Costs.
* **Accounting** opens at Senior Reaper. Allocate six reusable stamps, match optional budget requests and unlock Clean Books with Divine Audit.
* **Divine Audit** opens at Acting Supervisor. Defend a frozen copy of your decisions in three findings. The first commendation earns a medallion and unlocks Clerical Immunity.
* **Executive Suite** opens at Acting Supervisor with Records and Personnel. Sign or revoke policies, then bring Directive 04 to the final hearing. Reopen it to see all three endings on one save.
* **Private office** opens at Junior Reaper. Earn fourteen collectibles, pick three to display and save the arrangement. Preview and buy furniture, lighting and window views with souls. Staff, trophies and decorations survive restructuring.
* **Corporate restructuring** with permanent bonuses from Records and Personnel. Once both are open, reinvest spare packages in stamping or automation.
* **Keyboard play** supports Tab to navigate, Space or Enter to activate a control and P to pin the focused chart skill. Stop Repeat from the top of an open room.
* **Department jumps** in the full org chart let you inspect a prerequisite, visit its floor and return to your goal. Shift lists waiting decisions.
* **Illustrated elevator** with a compact directory option, skippable staff notes and links to earlier filings on amended and reincarnated certificates.
* **An animated office** inspired by 1960s safety posters. Keep an eye on the coffee.

## How to Play

Choose a visor and mug on arrival. **Shift → Visor & mug** lets you change them at any time. Watch the coffee for a tiny visitor.

Click the Intake poster or open **Shift → Posters**. Buy a print with souls to hang it immediately. Only the displayed poster grants a bonus. Your prints survive restructuring and you can swap back to the original for free.

Stamp ten certificates to afford **Probationary Ink**. Then choose between **Rubber of Authority** for stronger stamps and an **Unpaid Intern** who works independently. You can eventually buy both.

Once you have an intern, spend 250 souls on **Auto-Stamp** to unlock hands-free Repeat and add three souls per second. At 250,000 gross souls, open your shift report to review an optional reset. Spending souls on upgrades never reduces your gross earnings.

See the [review notes](docs/reviewer-feedback.md) for the playthrough feedback behind the changes. See the [progression guide](https://raw.githubusercontent.com/paulrobello/department-of-death/main/docs/progression.md) for the complete chart and reset rules.

## Controls

| Action | Control |
| --- | --- |
| Stamp a certificate | Click or tap the stamp, or press Space |
| Keep stamping | Buy Steady Hand after Probationary Ink for 20 souls. Hold the stamp or Space for two stamps per second. |
| Speed up holding | Rapid Press raises the rate to three stamps per second for 100 souls and four for another 500. Repeat stays at two. |
| Preview an upgrade | Tap once on a touchscreen, hover with a mouse, or focus with Tab |
| Change the desk tree | Select a skill in the full chart. Buying on the desk keeps the layout in place. |
| Buy an eligible upgrade | Tap the selected skill again, click with a mouse, or press Enter |
| Explore the chart | Drag to pan, scroll to zoom and choose Fit to see every branch |
| Check affordability | Red shows how many more souls you need. Green means you can buy now. |
| Plan an upgrade path | Open the full org chart and choose Pin goal |
| Return to the desk | Choose Back to desk or press Escape |

On mobile, tap **Shift** for the **Sound** and **Music** switches, or use the buttons below the stamp. **Sound** mutes all audio. **Music** toggles the soundtrack. Use **Shift → Soundtrack** to choose a room theme for this session or return to Automatic. See the [soundtrack credits](docs/music.md).

## Installation and Updates

Choose **Install** on your first visit or open **Shift → Install app** later. The game uses the browser’s install prompt when available and shows instructions otherwise. **Not now** dismisses the invitation for this browser profile. Launching from the app icon still requires a network connection.

When a new build arrives during a shift, choose **Reload** to save and switch builds or **Later** to keep playing. On startup, a stale page can refresh once before you begin playing.

## Saving Progress

**Shift → New game** offers a separate confirmation to erase all progress in this browser and start again with Harold. Sound and music preferences stay. Use Corporate Restructuring to keep permanent progress instead.

Progress saves in your browser. Use the same browser profile and site address to resume. Local development and the public site have separate saves. Only one tab can run a shift at a time. The whole game pauses when the page loses focus. You earn no souls while the game is hidden, unfocused or closed. Return to resume passive production.

## Development

Install Bun 1.4.5, Node.js 24.18.0, Git, Make, ImageMagick, pre-commit and actionlint.

```sh
git clone https://github.com/paulrobello/department-of-death.git
cd department-of-death
bun install --frozen-lockfile
pre-commit install
make dev
```

Open [the local desk](http://127.0.0.1:4319/). Use `make dev-stop` to stop the server or `make dev-restart` to restart it.

| Command | What it checks |
| --- | --- |
| `make checkall` | Formatting, lint, types, images and unit tests |
| `make checkall-ci` | Fast checks, production build and all pre-commit hooks, including secret scans |
| `make browser` | An isolated playthrough in Chromium with the dev server running |
| `make build` | Creates the static site in `dist/` |

Run `bunx playwright install chromium` before the first local browser test. Screenshots go to `.local/`.

Run `make icons` with librsvg and ImageMagick 7 to regenerate the browser and app icons from `public/favicon.svg`. Run `make social` with Playwright Chromium and ImageMagick 7 to rebuild both sharing cards from the game artwork and bundled fonts. The production build serves the checked-in files.

## Deployment

[GitHub Actions](https://github.com/paulrobello/department-of-death/actions/workflows/pages.yml) runs lint, type checking, tests and a production build for pull requests and pushes to `main`. After all checks pass on `main`, GitHub Pages publishes that build to [death.pardev.net](https://death.pardev.net/).

## License

The game source code uses the [MIT License](https://raw.githubusercontent.com/paulrobello/department-of-death/main/LICENSE). [Anton](https://raw.githubusercontent.com/paulrobello/department-of-death/main/public/licenses/Anton.txt) and [Barlow Condensed](https://raw.githubusercontent.com/paulrobello/department-of-death/main/public/licenses/Barlow-Condensed.txt) use the SIL Open Font License. See the [audio notes](https://raw.githubusercontent.com/paulrobello/department-of-death/main/docs/audio.md) for the origin of the sound effects.
