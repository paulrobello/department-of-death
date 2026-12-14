# Department of Death

**Product requirements · December 14, 2026 · Implemented through P18**

You start with a rubber stamp and a dead man who replied all. By the end, you run the afterlife. Along the way, you might get Harold Jenkins his job back, find two death certificates for Elias Vane, and find out why Gary has spent 4,000 years on probation.

[Current game](#1-current-game) · [Player journey](#2-player-journey) · [Economy](#3-one-wallet-for-the-entire-building) · [Skills](#4-the-org-chart) · [Floors](#5-the-building) · [Mystery](#6-the-office-and-the-mystery) · [Restructuring](#7-restructuring-and-continuity) · [Experience](#8-presentation-and-controls) · [Delivery](#9-release-plan) · [Verification](#10-acceptance-and-playtesting)

The campaign runs through P7, with eight optional expansion floors in P8–P15. P16–P18 add office upgrades, travel, linked cases, room audio and regression coverage. Section 5 lists [floor access and first assignments](#5-the-building). Use the [progression guide](docs/progression.md) for live prices and reset rules. The [release plan](#9-release-plan) records what each phase delivers. The [playtest questions](#10-acceptance-and-playtesting) remain open for player feedback.

## 1. Current game

**Department of Death** is a single-player incremental comedy for desktop and mobile browsers. The player stamps procedurally generated certificates, earns souls, hires help and spends earnings on an interactive org chart. An optional Intake tutorial follows the first stamps and purchases. Every floor offers a replayable walkthrough alongside its live controls. After choosing a visor and mug logo, the player starts with Harold Jenkins on the desk.

| System | Playable today |
| --- | --- |
| Intake | Click, tap or press Space. After Probationary Ink, Steady Hand (20 souls) unlocks holding at two stamps per second. Rapid Press raises it to three (100 souls) and four (500 more). Auto-Stamp unlocks hands-free Repeat. Manual input replaces Repeat. The intern works a separate pile. |
| Certificates | Seeded names, portraits, causes, last words and occasional animal guests. The archive reconstructs old cases in pages. |
| Skills | 81 nodes across 19 department trees, including 26 at Intake. Production nodes have three or five levels. Level two costs five times the base price. Each level after that costs ten times the previous price. Level one meets prerequisites. |
| Planning | Preview effects and prices, pan and zoom, fit the chart, pin a goal and see missing prerequisites. On touchscreens, tap to inspect and tap the selected node again to buy. A mouse click or Enter buys an eligible upgrade immediately. |
| Earnings | Start at one soul per stamp. First upgrade costs ten. The desk rate combines automatic income with recent stamp payouts. Spending reduces the wallet only. |
| Promotions | At 1,000 gross souls, Junior Reaper opens Appeals, the archive and the private office. Senior Reaper opens six more departments at 10,000. Acting Supervisor opens Maintenance, Divine Audit, Temporal Affairs and Entropy at 50,000. Restructuring becomes available at 250,000. |
| Restructuring | Optional reset awards Severance Packages. Records and Personnel provide permanent Intake bonuses. Personnel also opens Floor 3. Records opens the investigations board on Floor 2. |
| Persistence | Browser-local save, single active tab, install prompt and guarded update reload. Launch requires a network connection. Progress runs only while the page is focused and visible. Returning or reloading grants no catch-up. |

Keep the [current skill prices, formulas and inheritance rules](docs/progression.md) as the Intake reference. See [player controls](README.md#controls), [economy and reset logic](src/game.ts) and [save ownership](src/main.ts). The [chart history](docs/progression.md#chart-design-history) explains the original scale estimate. Floor numbers identify destinations. They do not prescribe the order of play.

## 2. Player journey

Design for three ways to play in the same save. A player with a minute can buy an upgrade and read a funny case. A player staying longer can solve a routing problem or follow a lead. A returning player can resume a draft or claim a report that was already ready. Passive earnings resume with focused play.

**First shift.** Choose a visor color and mug emblem or keep the green visor and skull. Personal choices can be changed from Shift. Buy motivational posters with souls and hang one at a time at Intake. Only its effect applies. Poster ownership survives restructuring. Keep the opening desk uncluttered. After Probationary Ink, the player chooses a stronger stamp or an intern. At 1,000 gross souls, the promotion notice appears and the elevator highlights the first appeal. Gary has a message in the directory.

> Someone has appealed your decision. Apparently we have a process for that.

The player can defer the hearing indefinitely. The archive still opens on schedule. A player taking the elevator finds a petitioner, examines the evidence and issues a ruling. The first ruling opens the Appeals tree. The player can spend the souls earned downstairs immediately, pin a joint upgrade or ride back to Intake.

**Established shift.** The player routes mail, assigns a clerk, sends a team into the field and hears a returning petitioner. The office keeps working during each activity. A concise shift report explains which departments earned what and which decisions changed the building.

**Long game.** Restructuring accelerates future shifts. The player keeps relationships, discoveries and their office, experiments with different skill combinations, gains authority over policy and eventually decides what the department is for. Free play continues after an ending.

### Product boundaries

- The original Intake route must always reach restructuring on its own. Other rooms offer new decisions, stories and strategies. No mandatory daily visits, upkeep penalties, forced interruptions or expiring cases.
- Every production department needs a distinct action, a visible consequence and a reason to return beyond a rate increase. An upgrade screen alone does not qualify as a floor.
- Keep play single-player and local. Accounts, competitive rankings, real-money currencies, paid speedups and a multiplayer economy are outside this plan.

## 3. One wallet for the entire building

**Every soul earned anywhere can buy skills in any department where the player has begun work.** Current location, earning source and staff assignment never restrict spending. Players may specialize, spread their investment or save for a joint skill.

### Access and participation

| State | What the player can do | Transition |
| --- | --- | --- |
| Locked | See a destination and its requirement, except deliberately hidden story locations. | Reach the listed milestone or acquire the department. |
| Open for orientation | Visit, inspect the tree, pin a goal and try the first activity. | Complete one meaningful, free action listed in section 5. |
| Active | Buy eligible skills from the room or the building chart. Use the department independently of other rooms. | Permanent. Leaving, idling and restructuring retain participation. |

Intake starts active. Merely viewing a room never counts as participation. Orientation requires no skill purchase, staff opening, spare soul balance or successful puzzle score. A player can leave and resume it. An explicit unlock that already includes doing the first job counts immediately. Newly opened rooms explain the exact action required. Previously purchased Records and Personnel are grandfathered as active when their rooms ship.

### Accounting rules

- Credit each award once to the spendable balance and to gross shift income. Attribute it to one source and one category, active or automatic. Keep the Intake manual and automatic breakdown available. Show occasional case awards separately from sustained production.
- Deduct a purchase once from the shared balance. Gross income, promotion eligibility and earned package thresholds never fall when spending. Retain fractional earnings internally and display whole spendable souls.
- Severance Packages retain their specific purpose of permanent access. Evidence, furniture, staff traits and discoveries are progress or collectibles. No floor introduces its own required skill currency.
- Settle elapsed production at the old rate before a change takes effect. Recheck access, prerequisites, level cap and funds together at purchase. A failed purchase changes nothing. A pinned goal reserves no funds. Buy path purchases the missing prerequisites and target together only when all required activities are unlocked and the full price is affordable.
- Leaving Intake releases held input. Explicit Repeat may continue while the game is visible and focused, with a persistent stop control. Space elsewhere operates the focused control. Pause all gameplay, audio, animation and income while unfocused, hidden or closed.
- Background production runs once per producer regardless of which screen is mounted. Active choices never resolve themselves. A completed expedition can wait indefinitely for its report to be opened.

**Worked example.** Intake earns 1,000 souls. The player has spent 700 and resolves an appeal worth 50. They now have 350 available and 1,050 gross. From the elevator they buy a 200-soul Appeals skill and a 100-soul Intake upgrade. Every room shows 50 available and 1,050 gross. A 75-soul purchase shows a shortfall of 25. Numbers illustrate accounting only.

## 4. The org chart

Each active floor has a readable local tree. The full org chart connects those trees. Opening the chart from a room focuses its skills. Selecting a remote prerequisite shows its department, price, effect, participation requirement and a route there. Returning restores the original goal and view.

Start each new floor with a small set of meaningful choices. Include a branch for hands-on play, one for delegation or convenience, and a distinctive local mechanic. Expand based on observed play. The earlier ambition of roughly 800 nodes across 16 departments is a possible scale, never a release quota.

### Joint skills

A joint skill appears in each participating tree and once in the overall plan. It has one identity, one price, one level and one effect. All named floors must be active and all listed prerequisites met. Buying from either end immediately updates both views. Ordinary local progress remains possible without pursuing a connection.

| Joint skill | Requires | What changes |
| --- | --- | --- |
| Return to Sender | Intake's Carbon Copies and Appeals' Right of Reply | A selected ruling can return to Intake with a new certificate and a one-time bonus. |
| Chain of Custody | Records' Evidence Locker and Appeals' Right of Reply | A solved case adds a one-use exhibit ruling to an Appeals hearing. |
| Union Break | Personnel's Relief Pool and Mailroom's Sorting Station | Mabel adds 10 souls per second while on call with both bins served. The approved route continues through repairs even without this upgrade. |
| Carbon Reincarnation | Records' Duplicate Index and Reincarnation's Previous Life | A copied certificate can identify a new arrival as their own next of kin. |
| Previously Owned Souls | Personnel’s On the Job and Reincarnation’s Previous Life | The most recent clerk to stamp a returning soul keeps double counter output next shift. |
| Court Costs | Legal’s Lead Counsel and Accounting’s Ink Allowance | Each stamp in the filed Intake budget adds 10 souls to each new class settlement. |
| Clean Books | Accounting’s Ink Allowance and Night Accounts plus Divine Audit’s Preparation Ledger | Double the Appeals allocation and earn 6 extra souls per second for a balanced budget. |
| Hazard Pay | Maintenance's Inspection Kit and Field Operations' Survey Team | A repaired tool reveals a safer expedition route. |
| Your Call Is Important to Us | IT's Hold Music and Hell's Queue Management | A capped wait bonus applies to the next eligible manual payout once. |

A joint purchase cannot be its own prerequisite, directly or indirectly. A bonus case cannot generate another copy of itself. Cap repeatable effects and state the cap in the preview. Count shared prerequisites once in a pinned plan. Show remaining soul cost separately from non-purchase requirements. Recalculate after any purchase or reset.

### First playable connection

Appeals has two opening skills. **Right of Reply** costs 200 souls and lets a petitioner answer one follow-up question. **Precedent Binder** costs 200 and lets the player reuse a prior ruling on a similar case after reviewing its consequences. Neither blocks the other.

**Return to Sender** costs 500 souls once both requirements are met. Choose a resolved eligible petitioner and send their amended file to the next available Intake slot without displacing the current certificate. Stamping it pays one additional ordinary stamp award, without advancing the fifth-stamp count twice. Preserve the original archive entry and link the amendment. A returned file cannot be referred again. The bonus is consumed once even across a reload.

## 5. The building

The elevator opens onto an illustrated cutaway. Every destination shows its current state, available work and any pending result. A compact directory provides the same actions without zooming. A floor under development has no purchasable access or progression dependency. Keep the existing package bonuses available during rollout.

| Floor | Department | Access | Free action that activates its tree |
| --- | --- | --- | --- |
| 15 | Entropy | Reach Acting Supervisor | Inspect the machinery |
| 14 | Parallel Offices | Own Personnel | Copy the live roster |
| 13 | Temporal Affairs | Reach Acting Supervisor | Start the ledger |
| 12 | Heaven | Open either package department | Welcome the first group |
| 11 | Public Relations | Reach Senior Reaper | Publish a statement |
| 10 | IT | Reach Senior Reaper | Connect a processing rule |
| 9 | Legal | Reach Senior Reaper | Seal one class action |
| 8 | Accounting | Reach Senior Reaper | File a complete budget with six reusable stamps |
| 7 | Executive Suite | Own Records and Personnel and earn Acting Supervisor | Sign a first policy |
| 6 | Divine Audit | Reach Acting Supervisor | Answer a sample finding |
| 5 | Reincarnation | Own either package department | Release a starter soul into a new life |
| 4 | Appeals | Reach Junior Reaper | Issue a ruling |
| 3 | Personnel | Spend one Severance Package | Assign the provided relief clerk |
| 2 | Records | Spend one Severance Package | Link two supplied exhibits |
| 1 | Intake | Start the game | Already active |
| B1 | Mailroom | Reach Senior Reaper | Connect the starter chute to its destination |
| B2 | Maintenance | Reach Acting Supervisor | Restore a demonstration machine |
| B3 | Hell | Own either package department | Route the first waiting group |
| B4 | Unlisted floor | Corroborate the missing-floor clue | Story destination without a separate tree |
| Annex | Field Operations | Reach Senior Reaper | Dispatch the training team |
| Office | Private office | Reach Junior Reaper | Display trophies and customize the room. No separate tree. |

Use the highest earned title for access. A player returning after restructuring never needs to re-earn a floor invitation. The archive remains available independently of the paid Records department.

### 1 · Intake

Keep the stamp in a predictable position. Preserve the satisfying impact, fifth-stamp buildup, absurd last words and the ability to read at leisure. Add a modest indicator for linked cases. Selecting it shows the previous encounter without advancing the pile. The desk remains a viable full-session activity.

### 2 · Records

Investigate discrepancies using portraits, dates, causes, witnesses and archived forms. Select pairs of exhibits on the corkboard and propose a conclusion once all required links are in place. Give a specific explanation for an invalid link. Hints should narrow the search without solving it automatically.

A starter investigation presents two certificates for one death, signed by the same doctor a century apart. Solving it opens a case series and awards a displayable exhibit. Skill branches improve indexing, batch related paperwork or reveal associations. Supply authored evidence when the player's archive is small. Never depend on a rare random roll to advance a required lead.

### 3 · Personnel

Recruit employees with a strength, a comic limitation and a personal ambition. Compare assignments before confirming them. A clerk occupies one post at a time. Reassignment is free and immediately updates the affected departments. A vacant post returns to its baseline productivity.

Brenda finds extra souls in Appeals settlements but takes extravagant lunches. Kevin can operate a distant machine but rearranges the furniture. Dave is alive and would appreciate discretion. Limitations create assignment choices, never lost collectibles or penalties tied to the player's real schedule. Develop training, independent desks and team combinations. Retain hires and personal stories through restructuring.

### 4 · Appeals

Read a petition, inspect evidence, optionally question a witness and choose a disposition. Show the likely administrative consequence before commitment. Record the ruling, award the result once and schedule any callback. Cases can be set aside. Neither a timer nor a universally correct verdict should dictate the decision.

**Pilot hearing — Bernard Whitmore.** Bernard choked on a fortune cookie promising a long life. His file contains the fortune, a receipt and the waiter's statement.

| Ruling | Immediate result | Later consequence |
| --- | --- | --- |
| Approve resurrection | Close the petition with a modest award | Bernard returns with a different cause of death |
| Deny the appeal | Receive the standard processing award | His widow sends a pointed letter |
| Refer the manufacturer | File a complaint and retain the receipt | A later hearing connects several identical fortunes |

Give each case a stable identity, evidence, distinct outcomes, follow-up conditions and a short closing joke. Track original and amended filings separately. If a related room has yet to ship, give the player a complete local resolution.

### 5 · Reincarnation

Combine a former occupation, an unresolved regret and an available life form. Preview likely traits, release the soul and discover the result in an illustrated encyclopedia. A litigious former accountant with a fondness for ponds might return as a territorial goose. Let the player recognize the goose at Intake later.

Offer experimentation, selective inheritance and automation for known recipes. Always supply basic ingredients. Discoveries persist, duplicate outcomes remain useful and repeated reincarnations cannot create an unlimited payout chain.

### 6 · Divine Audit

Inspect a short, frozen sample of the player's decisions against a ridiculous regulation. Find contradictions, produce supporting evidence or argue for an exception. The audit explains each finding and offers a retry. Reward clever defenses with commendations, policy options and office decorations. No audit can confiscate progress or suspend normal production. Branches emphasize preparation, exemptions and faster review.

### 7 · Executive Suite

Set department-wide policies with visible tradeoffs. Open Door raises Appeals awards by 50% and reduces Intake automation by 15%. Streamlined Docket raises automation by 35% and reduces base stamp income by 15%. Preview the departments affected and allow reversal. Limit concurrent policies so that the player chooses a management style. Unlock additional policy slots and unusual combinations through the executive tree.

After the central investigation, hold a hearing on the department's future. Let the player preserve the status quo, reform the system or disclose the missing floor. Each resolution changes dialogue, a visible part of the building and a permanent souvenir. Offer a deliberate way to revisit the hearing without erasing the save.

### B1 · Mailroom

Place belts, splitters, pneumatic tubes and sorting stations on a small grid. Route letters by destination, test a layout with visible envelopes and inspect the first bottleneck. A correct route starts persistent automatic production. Upgrade capacity, routing rules or available space.

Supply four starter belts, undo, rotation and tap-to-place controls. Show component prices and the total for new parts before applying. Deduct the cost from the shared wallet on a valid, affordable submission. Purchased parts can be reused across layouts and shifts. Let the player experiment in a draft while the last valid layout keeps running. Validate before applying. A loop or disconnected route cannot pay repeatedly for the same letter.

### B2 · Maintenance

Explore service corridors and repair machinery through short spatial puzzles involving gears, valves and power paths. Trace the fault, rearrange components and test the repair. Success opens a shortcut, improves a machine or uncovers a hidden room. Skills reveal diagnostic clues, expand available tools and enable alternate solutions. A puzzle can wait forever without breaking a working floor.

### B3 · Hell

Manage an overcrowded waiting room. Allocate limited seats, open service windows and group arrivals with compatible complaints. A fast queue may sacrifice a valuable group hearing. Show expected wait and throughput before changes. Skills specialize in intake capacity, group resolutions or absurd amenities. Cap waiting bonuses and queues. Nobody loses progress for being away.

### Annex · Field Operations

Choose a location, a team and equipment. Offer a brief playable investigation or an unattended assignment with an explicit duration and expected reward. Active encounters involve dialogue, route choices and evidence. Assignments advance only during focused play and stop at a report until claimed. Guarantee a training team so Personnel is optional. A dispatched employee cannot also fill an office post. Show that tradeoff before departure.

Return artifacts, recruits and leads to the building. Skills specialize in scouting, team composition or parallel assignments. Expedition rewards are unique to the dispatch and cannot be collected twice.

### 8 · Accounting

Allocate six budget stamps between Intake, Automation and Appeals. Compare proposed bonuses with the current budget before filing. Keep the old budget working until a new one is filed. Six optional requests reward particular allocations once each. Drafts, filed allocations and paid requests survive restructuring.

### 9 · Legal

Group nine waiting claims by cause of death. Choose a class and an unused argument, review the claimants and seal the settlement manually. Flat fees, per-person awards and witness testimony compete for three one-use columns. The best combination earns a bonus on the last seal. Preserve selections and paid settlements through restructuring. New dockets are optional and never interrupt Intake.

### 10 · IT

Configure a switchboard that routes completed work from Intake, Appeals, Field Operations, Legal and Hell. Preview three sample events at two speeds without changing live earnings. Express tickets pay immediately. Delayed tickets pay more after 15 focused seconds but can miss events on a busy line. The optional Repeat guard leaves amended and returning files for the player. IT never rules, dispatches, claims or spends on the player’s behalf.

The joint Hold Music and Queue Management upgrade banks 50 souls per focused minute with at least one seated Hell ticket, capped at 150. A direct press collects the whole-minute bonus once. Automatic stamps cannot collect it.

### 11 · Public Relations

Draft a response to a scandal. Preview its effect on public trust and the department’s earnings. Publish once and read how the news travels. Future headlines reflect previous decisions.

### 12 · Heaven

Match new residents to limited amenities. Compare the consequences before welcoming the group. A poor match still earns progress. Preserve the current plan and settled groups through restructuring.

### 13–15 · Experimental offices

Temporal Affairs records the last minute of focused automatic production. Arm a shorter slice or the full minute for one direct stamp per shift. Parallel Offices compares a draft roster against the live one without duplicating workers. Entropy temporarily trades a purchased machine’s output for a different kind of production. Each experiment has a free orientation. No ending depends on them.

## 6. The office and the mystery

**Personal office.** The first version has a furnished office and three display spaces for fourteen collectibles. Players can preview furniture, lighting and window scenes. Buy each once and re-equip it free. Place desks, animated pets, investigation trophies, cursed artifacts, paintings and windows overlooking the afterlife. Let the player preview, move, store and restore objects without loss. Gary has strong opinions about the executive bathroom. Decorations survive restructuring. They confer no required production benefit.

**Recurring cast.** Gary handles onboarding and increasingly implausible denials. Give each floor a recognizable host, a different comic voice and reactions to earlier decisions. Let dialogue be skipped and reread. Reuse the same person's identity across a certificate, hearing, assignment and later cameo.

**The unlisted floor.** Begin with two incompatible death dates. Follow with payroll records showing an intern hired 4,000 years ago. An elevator inspection sheet lists one extra stop. The player can corroborate the discrepancy through Records or alternate evidence from Appeals and Maintenance. Once proven, B4 becomes a permanent destination.

Inside, let the player examine abandoned desks, interview a forgotten employee and recover the directive that created the discrepancy. Log clues, available leads and unresolved questions in a casebook. An overlooked line of dialogue, an unlucky seed or a past ruling must never permanently lock the main investigation. The mystery rewards curiosity and remains optional for incremental progress.

## 7. Restructuring and continuity

The first package is earned at 250,000 gross souls in a shift. Each fourfold threshold adds one more, so 1 million earns two and 4 million earns three. Accepting is voluntary. Show the exact payout, losses, retained progress and next threshold before confirmation. A declined offer stays available.

Each of Records and Personnel costs one package once and doubles both existing Intake rates, giving ×4 together. Bank unused packages or, once both departments are open, spend each on a permanent 25 percentage point boost to Intake stamping or automation. Do not silently apply these multipliers again to department payouts or introduce a second charge to enter a purchased room.

| On confirmation | Required behavior |
| --- | --- |
| Reset | Clear the wallet, gross shift earnings, stamp cycle, ordinary skill purchases, extra levels and ordinary joint skills. Keep a last-shift report by source. |
| Inherit | Preserve F4–F6 and their existing level-one starts. Grant no immediate payout for inherited nodes. Their production resumes with focused play. Future permanent nodes must explicitly state what survives. |
| Keep | Preserve highest title, open and active rooms, package ownership, banked packages, archive, settings, staff, office, discoveries, story choices, pending cases and reward history. |
| Revalidate | Retain assignments and layouts. Suspend only effects whose required shift skills were lost. Explain how to restore each and keep a functional baseline. |
| Special cases | Keep the oldest signed policy, first IT rule and any pending tickets. Clear banked hold time, the temporal ledger and machine retirements. A qualifying counter clerk retains training for one shift. |
| In flight | Keep each expedition's agreed outcome and due time. Preserve incomplete hearings and drafts. Previously collected rewards stay collected. An unclaimed award counts in the shift in which it is collected. |

**Save compatibility.** Upgrade existing local saves in place. Preserve the case seed, archive indices, balances, purchases, prior shift, settings and time of last settlement. Infer floor access from earned titles and department ownership. Never grant retroactive job rewards. A player with both departments already purchased starts with both active and the existing ×4 Intake bonus.

Use stable identities for departments, skills, cases, staff and rewards. Keep generated certificates reproducible. Store the exceptional outcomes and links needed to reconstruct history. A reload, an update or a second tab must never fork a case, double-credit elapsed time or spend the same souls twice. If saving fails, show the failure and preserve recoverable progress before attempting migration again.

## 8. Presentation and controls

Preserve the illustrated 1960s safety-poster style, paper texture, expressive portraits, mechanical motion and dry bureaucratic voice. Give each floor its own silhouette, palette, host, ambient loop and action sound. For example, contrast the hushed Appeals chamber and its squeaking witness chair with the Mailroom's clattering overhead tubes.

- Keep the wallet, production summary, room name, elevator and chart reachable on every playable floor. Return to the last room without losing a draft or scroll position. Make routine travel skippable.
- Support pointer, touch and keyboard. Give drag interactions an equivalent select-and-place action. Maintain visible focus, readable labels, non-color status cues and a compact phone layout. Never let the stamp shortcut fire underneath a dialog.
- Respect reduced motion and sound preferences. Provide a visual equivalent for every bell or audio cue. Stop hidden room audio and avoid overlapping soundtracks during travel.
- Provide a concise shift report by source, with separate waiting decisions and ready reports. Use quiet indicators instead of interrupting the current task. Avoid repeated alerts for ignored activities.
- Keep the browser game responsive as the building grows. Load room-specific art on demand. Resume from saved state without replaying missed time.

### Optional cloud saves

Guest play must remain fully functional without login or connectivity after loading. During the owner preview, only the allowlisted Google account can sync on the production site. Keep the original browser save, require consent for the first upload and show both copies when progress diverges. Never combine currencies. Check the remote revision before replacing a save. Keep up to three recovery copies, preserve pause rules on resume and disclose linked resets in New game. Verify the flow on desktop and mobile with [the two-device test](tests/cloud-browser.ts).

## 9. Release plan

Each release must be playable with an existing save. Later floors cannot be prerequisites for an earlier release. Ship a complete local outcome wherever a future connection is unavailable.

| Phase | Playable scope | Exit condition |
| --- | --- | --- |
| P1 · First elevator ride | Preserve Intake, introduce the directory, shared chart, Appeals, case history and Return to Sender. | A fresh player reaches a hearing at 1,000 gross, rules, buys across floors and recognizes the amended certificate. An existing player can do the same without restarting. |
| P2 · People and place | Personnel, staff assignment, private office and first persistent trophies. | Reassign a clerk, observe the changed rates, display a reward and retain both through restructuring. |
| P3 · Automation | Mailroom grid, draft testing, passive throughput and a Personnel connection. | Build and improve a route, leave the room, reload and reconcile the exact income. |
| P4 · Investigations | Records, evidence links, casebook, returning cast and the first missing-floor leads. | Resolve a multi-case investigation from a small archive and use the result in Appeals. |
| P5 · New lives and fieldwork | Reincarnation, encyclopedia, expeditions and Carbon Reincarnation. Hazard Pay connects Field Operations and Maintenance in P6. | Recognize a former soul and complete both active and unattended assignments without duplicate rewards. |
| P6 · Below stairs | Maintenance, Hazard Pay, Hell and the unlisted floor. | Restore machinery, reorganize a queue and reach B4 through either evidence path. |
| P7 · Management | Three Divine Audit findings, four executive policies and a replayable hearing with three endings. | Defend a decision, change policy, resolve the mystery and continue playing after the credits. |
| P8 · Accounting | Reusable allocations, six budget requests and Clean Books. | File a free budget, change production, collect each award once and use a joint upgrade with Divine Audit. |
| P9 · Legal | Repeatable class actions, perfect docket bonuses and Court Costs. | Settle every matching claim with one seal, complete a docket and carry unfinished work into another shift. |
| P10 · IT | Switchboard, rule tests, Repeat guard and shared hold bonus. | Compare both routes, process a delayed ticket once, pause on blur and collect banked hold time with a direct press. |
| P11 · Public Relations | Scandals and statement drafting. | Publish a response and observe its consequences in the next edition. |
| P12 · Heaven | Resident preferences and scarce amenities. | Preview assignments and welcome residents without exceeding capacity or duplicating rewards. |
| P13 · Temporal Affairs | Focused production ledger and one-use stamp bonus. | Arm and collect a past interval once, excluding time away. |
| P14 · Parallel Offices | Staffing drafts, snapshots, optimization and forecasts. | Review then swap two legal plans while respecting field assignments. |
| P15 · Entropy | Reversible retirement and salvage. | Trade output, keep dependencies and restore the system without cash refunds. |
| P16 · Office and continuity | Illustrated elevator, prior files, staff reactions and office decor. | Review a linked case without stamping, recall a dismissed note and restore purchased decor without paying again. |
| P17 · Department connections | Chart jumps, prerequisite travel, waiting decisions, training inheritance and three new souvenirs. | Reach another floor from the chart, return without spending, and retain a named clerk’s training through one reset. |
| P18 · Campaign acceptance | Room ambience, keyboard pinning, in-room Repeat stop and returning characters. | Complete a keyboard-only route, verify one-tab spending, and pause all audio when unfocused. |

Floors 8–15 are optional expansions. The main campaign concludes in P7. Recover Directive 04 and visit the Executive Suite to call the hearing. The three resolutions change the boardroom, lift directory and dialogue. Each grants one permanent office souvenir. Continuing returns to Intake on the same save. Reopening the hearing replaces the current resolution and preserves the collection. See [management progression](docs/progression.md#management-and-the-final-hearing) for policy and reset rules.

**Appeals coverage.** The first three petitions have authored outcomes and a delayed callback. Routine petitions follow with distinct case identities. Verify that a ruling and its amendment each pay at most once.

## 10. Acceptance and playtesting

| ID | Scenario | Pass condition |
| --- | --- | --- |
| A1 | Stay at Intake | Reach restructuring without visiting another floor. Existing controls, skills, archive and inherited starts still work. |
| A2 | Open Appeals with zero available souls | A preview does not activate purchasing. A free ruling does. Leave, reload and buy from the building chart. |
| A3 | Spend in both directions | Buy Appeals skills with Intake earnings and Intake skills with Appeals earnings. Reproduce the worked example exactly. |
| A4 | Attempt competing purchases | With funds for only one purchase, rapid input or a second tab yields one debit and one unlock. |
| A5 | Pin a joint skill | Show every missing floor and prerequisite once. Buy from either tree and see the same ownership in both. Reject cyclic requirements before release. |
| A6 | Follow a returned case | Preserve the current certificate, link both records, reload before and after stamping, and pay the bonus exactly once. |
| A7 | Switch rooms and go away | Preserve income between rooms while focused. Freeze progress on blur, hide or close, with no catch-up. Award no hidden Repeat, manual rulings or duplicate expedition payouts. |
| A8 | Migrate and restructure | Test saves with neither, either and both package departments. Verify access, bonuses, ordinary resets, inherited nodes, drafts and permanent history against section 7. |
| A9 | Play on phone and desktop | Complete orientation, pinning, purchasing and return travel with touch alone and keyboard alone. Verify muted and reduced-motion play. |
| A10 | Complete the investigation | Reach B4 by both routes, revisit each ending and continue the same save without losing collectibles. |

### Regression coverage

| Criteria | Playthroughs and unit checks in tests/ |
| --- | --- |
| A1 | intake.test.ts and browser.ts |
| A2–A3 | acceptance.test.ts, appeals-browser.ts and keyboard-browser.ts |
| A4 | ownership-browser.ts uses two tabs sharing the Web Lock and save |
| A5 | wayfinding.test.ts, funding-browser.ts, connections-browser.ts and accounting-browser.ts |
| A6 | acceptance.test.ts, acceptance-browser.ts and continuity-browser.ts |
| A7 | pause-browser.ts, switchboard-browser.ts, ambience-browser.ts and music-browser.ts |
| A8 | people-browser.ts, records-browser.ts, basements-browser.ts and experiments-browser.ts |
| A9 | keyboard-browser.ts, tap-preview-browser.ts and connections-browser.ts |
| A10 | records-browser.ts, basements-browser.ts and management-browser.ts |

For each phase, run the repository checks and a real browser playthrough of the new loop. Include a fresh profile, an upgraded save and a returning player. Verify the visible results alongside the accounting. Exercise both narrow portrait and wide desktop layouts.

**First playtest decisions.** Observe whether players discover the elevator without coaching, understand when they can spend on another floor, and return voluntarily after the first petition. Ask what their ruling changed and what they are saving for. Compare time to first restructuring for Intake-only, mixed and mostly unattended play. Record which upgrades are chosen first and why.

If players visit only for a multiplier, improve the activity and its consequences before expanding the tree. If everyone must buy the same joint skill, revisit its price and effect. If players postpone a hearing for fear of lost income, make continuing production clearer. Use playtests to settle new prices, case frequency and later floor unlock thresholds before scaling content.
