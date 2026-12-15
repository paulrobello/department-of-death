# Project Audit Report

> **Project**: Department of Death (department-of-death)
> **Date**: 2026-12-14
> **Stack**: TypeScript, DOM, Vite, Bun, Biome and Playwright
> **Audited by**: Claude Code Audit System (Codex orchestration)
> **Revision**: `d4c476cb781f10a49fa97ae8edfa0c4870b907af` on main

---

## Executive Summary

The game has a well-tested economy and broad browser coverage, but the local browser suite caught a landscape regression on the first chart visit. The tutorial pushes the skill map 63.56 pixels below the safe area, and a separate restore defect can prevent a player from resuming a damaged save. Allow roughly two to four engineering days for the two high-priority fixes and their regression tests. No critical issue was confirmed in the reviewed scope.

### Issue Count by Severity

| Severity | Architecture | Security | Code Quality | Documentation | Total |
|----------|:-----------:|:--------:|:------------:|:-------------:|:-----:|
| 🔴 Critical | 0 | 0 | 0 | 0 | **0** |
| 🟠 High | 0 | 1 | 1 | 0 | **2** |
| 🟡 Medium | 1 | 1 | 2 | 1 | **5** |
| 🔵 Low | 1 | 0 | 1 | 3 | **5** |
| **Total** | 2 | 2 | 4 | 4 | **12** |

---

## 🔴 Critical Issues (Resolve Immediately)

None identified.

---

## 🟠 High Priority Issues

### [SEC-001] Validate migrated local saves before activating them
- **Area**: Security + Code Quality
- **Location**: `src/main.ts:454–528`, `src/game.ts:1148–1152`
- **Description**: The lock callback casts parsed JSON to State, fills selected defaults and assigns it before settlement and rendering. The catch covers parsing and migration only. A parseable save with a missing owned array reaches an unconditional includes call in model. Parse failures instead disable writes and show the same temporary-storage notice as a storage outage.
- **Impact**: A corrupt local save can break startup on every reload and leave the player without a working recovery screen.
- **Remedy**: Migrate into a candidate, validate it before assignment or persistence, preserve the original bytes on failure and offer recovery without syncing a fallback. Test valid old saves, malformed JSON and malformed collections across a focus handoff.
- **Effort**: M

### [QA-001] Keep the landscape chart inside the safe area during training
- **Area**: Code Quality
- **Location**: `src/desk.css:266–268`, `src/training.css:16`, `index.html:166–167`, `tests/install-browser.ts:80–117`
- **Description**: At 852 × 393 with 59 px side insets and 21 px below, the first chart lesson pushes the frame to y = 295.56. Its 140 px minimum height places the bottom at 435.56 instead of 372. Dismissing the lesson restores the bottom to 372.
- **Impact**: The first landscape chart visit clips the skill tiles and fails the local browser suite.
- **Remedy**: Reflow the tutorial and chart controls at short heights. Keep the existing minimum frame height and safe-area assertion. Verify first visit, replay and dismissal at all four existing viewport settings, then run make browser.
- **Effort**: M

---

## 🟡 Medium Priority Issues

### Architecture

#### [ARC-001] Separate dialog navigation from desk rendering
- **Area**: Architecture + Code Quality
- **Location**: `src/view.ts:408–429`, `src/view.ts:883–1013`, `src/view.ts:1077–1310`, `src/view.ts:1411–1751`
- **Description**: The mount closure owns page selection, saved scroll positions, chart disposal, reset behavior and delegated lesson and floor clicks. Parsight ranks render and open among the highest-churn functions, with cyclomatic complexities of 56 and 59.
- **Impact**: A navigation change can leave stale chart handlers, selection or tutorial state across unrelated rooms.
- **Remedy**: Give one navigation controller ownership of open, close and reset behavior. Preserve scroll restoration and focus in browser tests for chart exit, tutorial replay and New game.
- **Effort**: L

### Security

#### [SEC-002] Reject inconsistent cloud progress before restore
- **Area**: Security + Architecture
- **Location**: `src/cloud.ts:45–83`, `src/cloud.ts:102–114`, `src/game.ts:330–356`, `tests/cloud-state.test.ts:4–18`
- **Description**: The shape check accepts arrays without examining their contents and treats null defaults as unconstrained. The department check tests each name independently. In a local fixture, validState accepted both one Records entry and two identical entries. The manual reward rose from 2 to 4. Unknown skill IDs also pass the string check.
- **Impact**: Restoring inconsistent progress can silently change rewards and carry that state to linked devices.
- **Remedy**: Check department uniqueness, skill catalog membership and per-field collection and optional record invariants. Add fixtures for duplicate departments, unknown skills and legitimate advanced saves. Keep fractional balances valid.
- **Effort**: M

### Code Quality

#### [QA-002] Isolate skill eligibility rules in offer
- **Area**: Code Quality
- **Location**: `src/game.ts:627–676`
- **Description**: One predicate combines room participation, cross-floor exceptions such as I3 and previousTraining, rank limits and prerequisites. Parsight measures cyclomatic complexity 65. Price and affordability are calculated alongside it.
- **Impact**: A change to a single room gate is difficult to review independently of purchase and path rules.
- **Remedy**: Name the room predicates and cover their locked and active cases, joint skills, level caps and insufficient funds. Preserve the distinction between available and affordable.
- **Effort**: M

#### [QA-003] Exercise room lesson unlocks and saved positions
- **Area**: Code Quality
- **Location**: `tests/training-browser.ts:93–140`, `src/training.ts:185–189`, `src/training.ts:225–229`
- **Description**: The room loop accepts either a locked or unlocked label. Only Appeals exercises a first assignment to change that status. The loop skips lessons without resuming an intermediate room step.
- **Impact**: A mismatched first skill or forgotten room step can pass both viewport runs.
- **Remedy**: Check the expected first skill and trigger its transition for each applicable floor. Reload a partially read lesson and verify independent resume, skip and replay behavior.
- **Effort**: M

### Documentation

#### [DOC-001] Document local cloud setup and the limits of mock verification
- **Area**: Documentation
- **Location**: `README.md:94–120`, `CLAUDE.md:24–28`, `src/cloud.ts:92–94`, `.github/workflows/pages.yml:40–41`
- **Description**: The player instructions describe owner sync, but the development section omits the build switches and mocked test command. The maintainer guide covers these separately.
- **Impact**: Contributors can mistake an intentionally hidden panel for a failure or a mocked pass for production acceptance.
- **Remedy**: Link to the cloud guide, name VITE_GAME_SAVES_ORIGIN and VITE_GAME_SAVES_DB, explain that either missing value hides the UI and document make cloud-browser. Distinguish mocked tests from pending owner consent and the first live round trip.
- **Effort**: S

---

## 🔵 Low Priority / Improvements

### Architecture

#### [ARC-002] Narrow the commands visible to each floor
- **Area**: Architecture
- **Location**: `src/contract.ts:150–200`, `src/view.ts:411–426`, `src/accounting-view.ts:15`, `src/legal-view.ts:19`
- **Description**: All 16 room factories take the complete Actions interface. A room that only needs its own decision handler also sees unrelated commands such as reset and newGame.
- **Impact**: Tests need overly broad doubles and the type checker cannot flag a room calling an unrelated command.
- **Remedy**: Type each factory parameter with a Pick of the callbacks it uses. Verify that minimal test doubles compile and that the existing composition root still typechecks.
- **Effort**: M

### Code Quality

#### [QA-004] Keep lesson copy separate from HTML markup
- **Area**: Code Quality
- **Location**: `src/training.ts:166–173`
- **Description**: The template interpolates lesson titles, bodies and assignment labels as HTML. All current strings come from authored constants.
- **Impact**: Literal markup in future copy could alter the lesson layout. No untrusted input path was identified.
- **Remedy**: Use text nodes for lesson copy and keep the controls as static markup. Verify literal special characters, announcements and focus.
- **Effort**: S

### Documentation

#### [DOC-002] Record release recovery and save compatibility checks
- **Area**: Documentation
- **Location**: `README.md:124–126`, `CLAUDE.md:65–67`, `docs/audio.md:24–28`, `docs/music.md:3`
- **Description**: The release guide covers publication and version matching. It provides no recovery sequence or concise release history flagging save format changes. Audio review checkpoints live separately.
- **Impact**: A maintainer reverting a release has to reconstruct which prior build can read the current saves.
- **Remedy**: Add a short release record and rollback checklist covering save compatibility, the last verified revision, Pages redeployment, version verification and outstanding owner checks. Link it from the README.
- **Effort**: S

#### [DOC-003] Clarify the internal gameplay and save contracts
- **Area**: Documentation
- **Location**: `src/cloud.ts:58–94`, `src/game.ts:179–247`, `src/game.ts:686–704`, `CLAUDE.md:39–56`
- **Description**: The guide describes broad state rules, but the exported helpers fresh, buy, validState and setupCloud lack a concise description of their call contracts and limitations.
- **Impact**: Callers must inspect implementation details to distinguish validation, mutation and persistence responsibilities.
- **Remedy**: Document these as internal interfaces in the repository guide. State the time unit, purchase failure behavior, restore preconditions and when cloud setup returns no controller.
- **Effort**: S

#### [DOC-004] Index the soundtrack prompts by cue
- **Area**: Documentation
- **Location**: `docs/suno.md:1–29`
- **Description**: The shared settings lead directly into 19 numbered cue sections without an index.
- **Impact**: Finding a specific cue by title requires scanning the full prompt document.
- **Remedy**: Add a compact cue list and check that each link reaches the matching heading.
- **Effort**: S

---

## Detailed Findings

### Architecture & Design

The project separates floor logic, room views and the mutable browser controller. The main pressure points are the shared UI closure (ARC-001) and the size of the command interface passed into 16 rooms (ARC-002). The first combines the architecture and quality reviews. The second concerns compile-time coupling only. Neither finding establishes a current broken command. Parsight indexed 1,342 symbols across 188 files and returned populated churn history.

The cloud shape check surfaced in architecture review and is counted once under SEC-002. A large finite wallet alone does not establish a defect without an agreed economy ceiling. Duplicate departments demonstrably alter the multiplier. The Pages workflow intentionally keeps browser checks local. The observed failure belongs to QA-001, so this report recommends retaining the local browser gate.

### Security Assessment

SEC-001 combines the security and quality findings on local recovery. The startup impact raises its priority. The failure requires corrupt or incompatible local data and does not imply remote account access. SEC-002 concerns the meaning of saved values after parsing. The pinned save library checks session identity and revisions, while the application decides which gameplay values are valid. The two fixes share a validation contract.

The review sampled authentication, account changes, storage, cloud history and workflow permissions. No committed credential was identified in the reviewed paths. `bun audit` reported no advisories across 82 checked packages. The review did not probe production services or confirm a real Google upload. The owner check remains on blocked card `01a275d7664b76faa62e5e5ea03526f1`. The separate review-routing backlog item `01a275e4619273eea5fca8b536e0bc15` concerns agent communications outside the game. Neither existing card is included in the totals.

### Code Quality

The fast gate passed 111 tests in 35 files with 7,981 assertions. The repository contains 67 test files overall. No line-coverage percentage was measured. The review found no confirmed dead-code candidate, lint suppression or unresolved TODO requiring a card. QA-002 addresses change risk in the eligibility predicate. QA-003 addresses an observable gap between checking lesson copy and exercising the first assignment. QA-004 is preventive because the lesson strings are static.

`make browser` exited 2 at `tests/install-browser.ts:112`. Both 21-room tutorial runs passed before the failure. An isolated Chromium check reproduced the landscape bounds with the lesson open and measured a 161.42 px frame at y = 210.58 after dismissal. The skipped manifest test passed separately, including 13 asset responses. These are functional observations under elevated load. No timing comparison was made. The safe-area and tutorial cards `01a271fc9b8f76e0b634aac4320d6cd6` and `01a276f5bb967462808415446d814e30` covered separate features. QA-001 tracks their interaction.

### Documentation Review

The nine Markdown files cover setup, controls, progression, architecture, asset provenance and acceptance scenarios. Parsight reported 53 live links and no high-confidence broken links. The review cross-checked 81 skills across 19 trees, 96 reincarnation combinations and 25 gallery entries. DOC-001 combines cloud configuration and verification status. It can be written now while the live check remains open. DOC-002 extends the existing release notes with recovery guidance. DOC-003 and DOC-004 address internal contracts and cue navigation. The project already has contributor instructions in the README and repository guide.

---

## Remediation Roadmap

### Immediate Actions (Before Next Deployment)

1. Resolve QA-001 and rerun the unmodified landscape assertion and complete browser suite.
2. Complete SEC-002 before SEC-001 so migrated local saves use the strengthened checks. Verify that recovery preserves original progress.

### Short-term (Next 1–2 Sprints)

1. Cover room transitions and eligibility boundaries with QA-003 and QA-002.
2. Isolate navigation in ARC-001 and clarify cloud setup in DOC-001.

### Long-term (Backlog)

1. Narrow room commands under ARC-002 and separate lesson copy from markup under QA-004.
2. Finish DOC-002 through DOC-004. Keep the release checklist and interface guidance in the same maintainer guide.

Estimates use S for a localized change, M for a change with several regression cases and L for a coordinated extraction. Severity reflects observed player impact and likelihood. Each issue counts once in its primary area.

---

## Positive Highlights

- The Web Lock uses the save key and coordinates focused play across tabs.
- The cloud adapter saves a local recovery copy before applying cloud progress.
- The CI workflow pins action revisions and limits deployment permissions to the Pages job.
- The browser suite checks actual safe-area geometry and caught a regression that passed unit tests.
- Deterministic game state supports repeatable tests of progression, resets and rewards.
- The progression guide documents formulas and retention rules alongside the playable campaign.

---

## Audit Confidence

| Area | Files Reviewed | Confidence |
|------|---------------|-----------|
| Architecture | 188 indexed, 10 change files plus targeted source reads | High |
| Security | 18 project files plus selected save-library sources | Medium |
| Code Quality | 67 test files inventoried, 3 central modules and targeted samples | Medium |
| Documentation | 9 Markdown files plus implementation samples | High |

Counts distinguish graph inventory from direct reading. The audit did not certify production access controls or test a physical phone. The phase order below accounts for shared edits. Keep issues in each lane sequential where paths overlap. SEC-002 and SEC-001 run first because they touch the gameplay and restore code reviewed by Code Quality.

---

## Remediation Plan

> This section is generated by the audit and consumed directly by `/fix-audit`.
> It pre-computes phase assignments and file conflicts so the fix orchestrator
> can proceed without re-analyzing the codebase.

### Phase Assignments

#### Phase 1 — Critical Security (Sequential, Blocking)

| ID | Title | File(s) | Severity |
|----|-------|---------|----------|
| SEC-002 | Reject inconsistent cloud progress before restore | `src/cloud.ts`, `src/game.ts`, `tests/cloud-state.test.ts` | Medium |
| SEC-001 | Validate migrated local saves before activating them | `src/main.ts`, `tests/ownership-browser.ts` | High |

#### Phase 2 — Critical Architecture (Sequential, Blocking)

| ID | Title | File(s) | Severity | Blocks |
|----|-------|---------|----------|--------|

#### Phase 3 — Parallel Execution

**3a — Security (remaining)**

| ID | Title | File(s) | Severity |
|----|-------|---------|----------|

**3b — Architecture (remaining)**

| ID | Title | File(s) | Severity |
|----|-------|---------|----------|
| ARC-001 | Separate dialog navigation from desk rendering | `src/view.ts` | Medium |
| ARC-002 | Narrow the commands visible to each floor | `src/contract.ts`, `src/accounting-view.ts`, `src/audit-view.ts`, `src/entropy-view.ts`, `src/executive-view.ts`, `src/field-view.ts`, `src/heaven-view.ts`, `src/hell-view.ts`, `src/legal-view.ts`, `src/lives-view.ts`, `src/mail-view.ts`, `src/maintenance-view.ts`, `src/parallel-view.ts`, `src/people-view.ts`, `src/press-view.ts`, `src/switchboard-view.ts`, `src/temporal-view.ts` | Low |

**3c — Code Quality (all)**

| ID | Title | File(s) | Severity |
|----|-------|---------|----------|
| QA-001 | Keep the landscape chart inside the safe area during training | `src/desk.css`, `src/training.css`, `tests/install-browser.ts` | High |
| QA-002 | Isolate skill eligibility rules in offer | `src/game.ts`, `tests/intake.test.ts` | Medium |
| QA-003 | Exercise room lesson unlocks and saved positions | `tests/training-browser.ts`, `src/training.ts` | Medium |
| QA-004 | Keep lesson copy separate from HTML markup | `src/training.ts` | Low |

**3d — Documentation (all)**

| ID | Title | File(s) | Severity |
|----|-------|---------|----------|
| DOC-001 | Document local cloud setup and the limits of mock verification | `README.md` | Medium |
| DOC-002 | Record release recovery and save compatibility checks | `CLAUDE.md`, `README.md` | Low |
| DOC-003 | Clarify the internal gameplay and save contracts | `CLAUDE.md` | Low |
| DOC-004 | Index the soundtrack prompts by cue | `docs/suno.md` | Low |

### File Conflict Map

| File | Domains | Issues | Risk |
|------|---------|--------|------|
| `src/game.ts` | Security + Architecture + Code Quality | SEC-002, QA-002 | ⚠️ Read before edit |
| `src/main.ts` | Security + Code Quality | SEC-001 | ⚠️ Read before edit |
| `src/view.ts` | Architecture + Code Quality | ARC-001 | ⚠️ Read before edit |

### Blocking Relationships

- SEC-002 → SEC-001: Complete the shared state checks before applying them to migrated local candidates.

### Dependency Diagram

```mermaid
graph TD
    P1["Phase 1: Critical Security"]
    P2["Phase 2: Critical Architecture"]
    P3a["Phase 3a: Security (remaining)"]
    P3b["Phase 3b: Architecture (remaining)"]
    P3c["Phase 3c: Code Quality"]
    P3d["Phase 3d: Documentation"]
    P4["Phase 4: Verification"]
    P1 --> P2
    P2 --> P3a & P3b & P3c & P3d
    P3a & P3b & P3c & P3d --> P4
    SEC002["SEC-002"] -->|blocks| SEC001["SEC-001"]
```
