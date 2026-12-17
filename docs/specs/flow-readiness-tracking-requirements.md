# Requirements Specification: `/flow-*` Project Skill Tracking & Pre-Release Readiness

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
The `/flow-*` suite spans 9 specialized skills across project mapping, design, spec checking, planning, research, debugging, refactoring, QA, and security. Some sweeps are essential before shipping to real users (especially security and functional QA), while others are situational or recommended milestones.

Today, no single mechanism tracks which `/flow-*` skills were run on a project, whether prior passes are still fresh after later code edits, or which required sweeps are still missing before release:
- Evidence is scattered across optional side-effect files (`docs/security-history.md`, `docs/audit-history.md`, optional `docs/qa/` exports; `/flow-spec-check` writes no project log).
- `docs/BACKLOG.md` (`REL-REQ-09`) surfaces overdue `SEC-`/`REF-` deferrals only from audits that *already ran*; if `/flow-security-audit` was never run, `BACKLOG.md` stays silent.
- Even the planned `/flow-qa` Mode 4 Release Check (`REL-REQ-24`) checks deploy configuration and dependencies without verifying whether required security, QA, refactor, spec-drift, or map/save-guard sweeps have been run and remain fresh.

As a result, a critical sweep (such as a pre-launch security audit) can be skipped purely through lack of attention.

- **Target Users (3-Line Profile)**:
  - **Who**: Solo developers and AI-assisted builders using the `/flow-*` suite across multi-session projects.
  - **What they already know / use**: `/flow-*` slash commands, Antigravity chats (frequently starting fresh chats per task), and Git + hosting platforms (with mixed Git experience).
  - **What they care about most**: Confidence that no critical pre-release step (especially security or QA) was accidentally skipped, without adding daily bureaucracy or prompt fatigue.

### Goals
- Automatically track which `/flow-*` skills have been run on a project and whether their passes remain fresh after subsequent code or risk-zone edits.
- Adapt required pre-release gates automatically to what the project actually contains (UI, auth/DB/APIs/payments, living specs) while allowing editable overrides and explicit waivers.
- Surface missing or stale sweeps proactively at true build milestones (via interactive Milestone Prompt Cards with snooze) and in `docs/BACKLOG.md`.
- Enforce a hard pre-release gate inside `/flow-qa` Mode 4 Release Check that blocks placing a `ready-*` tag when a required gate is missing, failed, or stale, unless explicitly waived with a recorded reason.
- Keep the suite lean: stay at 9 plugins, add zero always-on rules, and keep `docs/FLOW_STATUS.md` strictly on-demand.

### Explicit Non-Goals / Deferred Scope
- Adding a 10th `/flow-*` slash command (such as `/flow-status`): readiness views and refresh route through `/flow-project-map` Mode 3, `/flow-qa` Mode 4, `docs/BACKLOG.md`, and natural prompts (*"what's left before release?"*).
- Hard-gating `/flow-qa` Mode 3 (Visual, Accessibility & Performance sweep) as a separate pre-requisite: kept **Recommended** because Mode 4 already runs it on first go-live per `REL-REQ-24`.
- Cloud CI dashboards, multi-reviewer approval workflows, or automated deployments.
- Modifying imported upstream plugins (`deep-research`, `gemini-frontend-design`, `floorplan`).

### Anti-Goals
- False sense of security: treating a weeks-old pass as fresh after auth/DB/payments changed, or treating a `Report Only` run with unresolved Critical/High findings as passed.
- Prompt fatigue during everyday feature cycles (milestone cards must never fire on ordinary mid-slice cycles or repeat after snoozing).
- Token bloat in always-on rules (`AGENTS.md` / `GEMINI.md` line and byte caps must remain intact).

### Hard Boundaries & Confirmation Gates
- **Never**:
  - Stamp any required gate `Fresh` without observed, verified completion output meeting pass criteria.
  - Auto-waive a required pre-release gate without explicit user confirmation and a recorded reason.
  - Edit application source code while checking or refreshing readiness status.
  - Exceed established `AGENTS.md`, `GEMINI.md`, `PROJECT_MAP.md`, or description caps (`validate-suite.ps1`).
- **Never without my yes**:
  - Waiving/overriding a missing, failed, or stale required gate at Release Check (requires a 1-line reason).
  - Changing user-edited project profile overrides or permanent `N/A` waivers.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Native Antigravity plugins in `Gemini-Skills` (`plugins/flow-*/`: `SKILL.md`, `references/`, `rules/`), validated by `scripts/validate-suite.ps1` and deployed via `scripts/sync-plugins.ps1`.
- **Stack / Integration Context**:
  - **Single canonical recipe home**: `plugins/flow-spec-check/rules/reliability-loop.md` gains a concise `§ Readiness ledger` section (schema, self-stamping, profile detection, scoped staleness, pass criteria, waivers) and reuses existing `§ Risk zones` paths and diff keywords so skills cite it in 1 line without duplicating protocol text (`REL-REQ-11`).
  - **Self-stamping skills**: `/flow-security-audit`, `/flow-qa`, `/flow-refactor-audit`, `/flow-spec-check`, and `/flow-project-map` stamp `docs/FLOW_STATUS.md` upon verified completion; `/flow-plan` increments `slicesSincePass` on verified slice close-out and evaluates the 2 milestone triggers.
  - **Visibility & gating touchpoints**: `docs/PROJECT_MAP.md` Smart Doc Index (registers `docs/FLOW_STATUS.md` on-demand), `plugins/flow-project-map/skills/flow-project-map/references/backlog-template.md` (`docs/BACKLOG.md`), `/flow-project-map` Mode 3 (on-demand readiness view + brownfield seeding), and `/flow-qa` Mode 4 Release Check (coordinates directly with `REL-REQ-24` in `docs/specs/flow-reliability-loop-requirements.md`).
- **Languages & Regions**: No *(developer-facing English Antigravity skill suite; not a localized end-user UI)*.

### System / Workflow Diagrams

```mermaid
stateDiagram-v2
    [*] --> NotApplicable: Profile says N/A (or permanent N/A waiver)
    [*] --> NeverRun: Applicable by profile
    NotApplicable --> NeverRun: Risk-zone / UI / Spec capability added later
    NeverRun --> Fresh: Verified pass (0 Critical/High/Fail blockers)
    NeverRun --> Failed: Run completed with open Critical/High/Fail blockers
    Failed --> Fresh: Blockers fixed & re-verified
    Fresh --> Stale: Scoped paths change after lastPassedCommit
    Stale --> Fresh: Re-run passes & updates stamp
    NeverRun --> Waived: Explicit 1-release waiver (reason logged)
    Stale --> Waived: Explicit 1-release waiver (reason logged)
    Failed --> Waived: Explicit 1-release waiver (reason logged)
    Waived --> Stale: Release confirmed live / next release starts
```

```mermaid
flowchart LR
    A["Tracked Skill Finishes"] -->|"verified result"| B["Stamp docs/FLOW_STATUS.md"]
    C["Code / Risk / Slice Changes"] -->|"scoped git diff or date fallback"| D["Evaluate Fresh vs. Stale"]
    B --> D
    D --> E["docs/BACKLOG.md & /flow-project-map Mode 3"]
    D --> F["/flow-plan Close-Out Milestone Check (2 triggers + snooze)"]
    D --> G["/flow-qa Mode 4 Release Check"]
    G -->|"all required Fresh or Waived"| H["Allow ready-* Tag"]
    G -->|"any NeverRun / Failed / Stale"| I["Block ready-* Tag (Fix or 1-Release Waiver)"]
```

---

## 3. Functional Requirements, Key Entities & Vertical Slices

### Glossary (Plain-Language Status Labels)
| Internal Status | User-Facing Plain Label | Meaning |
| :--- | :--- | :--- |
| `Fresh` | **Ready** | Verified pass with 0 unresolved Critical/High/Fail blockers, and no scoped files changed since |
| `NeverRun` | **Never run** | Applicable required/recommended gate has no verified pass yet |
| `Stale` | **Needs re-check** | Passed previously, but scoped files (or `>= 4` slices for Refactor) changed since the last pass |
| `Failed` | **Blocked (open findings)** | Skill ran, but unresolved Critical/High/P0/P1/Fail blockers remain |
| `NotApplicable` | **Not applicable** | Outside detected project profile or permanently marked `N/A` (auto-reopens if capability is added) |
| `Waived` | **Accepted risk (this release)** | User explicitly waived a required gate for one release with a recorded 1-line reason |

### Key Entities & Rules *(Compact Inline Constraints)*
| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Transition Rules |
| :--- | :--- | :--- | :--- |
| `ProjectProfile` | `hasUI` (req bool), `hasRiskSurface` (req bool), `hasSpecs` (req bool), `hasGit` (req bool), `lastDetected` (req YYYY-MM-DD), `userOverrides` (nullable map) | Auto-detected from repo manifests/files; editable | Re-checked at Health Check, milestone close-out, and Release Check; newly detected capabilities auto-promote `NotApplicable -> NeverRun` |
| `SkillGateRecord` | `gateId` (req), `skill` (req), `mode` (req), `tier` (req), `status` (req), `lastRunDate` (nullable), `lastPassedCommit` (nullable), `lastPassedMode` (nullable), `slicesSincePass` (req int >= 0), `openBlockers` (req int >= 0), `resultSummary` (nullable <= 160 chars), `waiverKind` (nullable), `waiverReason` (nullable <= 200 chars), `waiverReleaseTag` (nullable) | `tier: Required \| Recommended \| Situational`; `status: NeverRun \| Fresh \| Stale \| Failed \| NotApplicable \| Waived`; `waiverKind: permanent-na \| one-release-risk` | Stamps `Fresh` only when `openBlockers == 0`; `Fresh -> Stale` on scoped changes; `one-release-risk` resets to `Stale` once that release goes live or a new release cycle begins |
| `MilestoneSnooze` | `trigger` (req), `snoozedAtSliceCount` (req int >= 0), `snoozedUntil` (req) | `trigger: pit-stop \| mvp-complete`; `snoozedUntil: next-milestone \| release-check` | Suppresses repeat Milestone Prompt Card until slice threshold advances (`+4` slices for `pit-stop`) or Release Check runs |

### Required Gate Matrix (Filtered by Project Profile)
| Gate ID | Skill & Tier | Profile Trigger | First Go-Live Requirement | Later-Release Staleness Trigger | Later-Release Refresh |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `SEC` | `/flow-security-audit` (`Required`) | `hasRiskSurface = true` (auth, DB, APIs, payments, user data, security rules) | **Mode 3** (Full Pre-Launch Red-Team) | Risk-zone paths/keywords (`reliability-loop.md`), `firestore.rules`/`storage.rules`, auth/deploy config, or dependencies changed | **Mode 2** (Targeted Red-Team on changed risk scope) or Mode 3 |
| `QA` | `/flow-qa` (`Required`) | `hasUI = true` | **Mode 1** (Live Walkthrough) or **Mode 2** (E2E Suite) | Mapped `SCR-xxx` UI screen files or core app logic changed | Mode 1 or Mode 2 covering changed flows |
| `REF` | `/flow-refactor-audit` (`Required`) | All codebases | **Mode 2** (Pit-Stop) or **Mode 3** (Deep Overhaul) | `slicesSincePass >= 4` (or major structural pivot) since last pass | Mode 2 (Pit-Stop) |
| `SPEC` | `/flow-spec-check` (`Required`) | `hasSpecs = true` (`docs/specs/*-requirements.md`) | **Mode 2** (Spec-vs-Code Drift Check) | Living spec files or implemented slice source files changed | Mode 2 |
| `MAP` | `/flow-project-map` (`Required`) | All projects | **Mode 3** (Health Check + save guard verified) | Structural paths added/moved/deleted or save guard missing | Mode 3 (mechanical check) |

*(**Recommended / Non-Blocking**: `/flow-qa` Mode 3 Visual/A11y/Perf [also executed automatically during Mode 4 first go-live per `REL-REQ-24`], `/flow-spec-check` Mode 1 pre-code stress test, `/flow-security-audit` Mode 1 design threat model. **Situational / Logged-Only**: `/flow-discuss-design`, `/flow-plan`, `/flow-debug`, `/flow-research-resolve`.)*

### Iterative Vertical Slices (`Now / Next / Later`)

- **`Now (Slice 1 — Ledger, Profile, Staleness & On-Demand Visibility)`**:
  - [ ] **`RDY-REQ-01` — On-Demand Skill Ledger (`docs/FLOW_STATUS.md`) & Self-Stamping**: Maintain a single human-readable Markdown ledger (`docs/FLOW_STATUS.md`, registered in `docs/PROJECT_MAP.md` Smart Doc Index as on-demand) using a single canonical recipe in `plugins/flow-spec-check/rules/reliability-loop.md` (`§ Readiness ledger`), so that tracked skills update readiness automatically without manual bookkeeping or duplicated skill text.
    - **Given** a tracked skill (`/flow-security-audit`, `/flow-qa`, `/flow-refactor-audit`, `/flow-spec-check` Mode 2, `/flow-project-map` Mode 3) completes, **When** it finishes, **Then** it automatically updates its row in `docs/FLOW_STATUS.md` with date, mode, current Git commit hash (or `no-git`), `openBlockers`, and a 1-line summary, and resets `slicesSincePass` to `0` on pass.
    - **Given** a `/flow-plan` cycle marks a slice `[x]` at close-out, **When** close-out succeeds, **Then** `slicesSincePass` increments by `1` on applicable gates (without running any audit).
    - **Given** `docs/FLOW_STATUS.md` is created for the first time, **When** `docs/PROJECT_MAP.md` exists, **Then** `docs/FLOW_STATUS.md` is listed as an on-demand row in the Smart Doc Index (`"Read ONLY When: checking release readiness, running Health Check, or stamping a completed sweep"`).
  - [ ] **`RDY-REQ-02` — Auto-Detected, Editable Project Profile & Capability Re-Activation**: Automatically detect `hasUI`, `hasRiskSurface`, `hasSpecs`, and `hasGit` from project manifests and files (`package.json`, `pubspec.yaml`, `firebase.json`, `firestore.rules`, `storage.rules`, auth/payment/DB dependencies, `docs/specs/*-requirements.md`, `.git/`), so that each project enforces only relevant gates and automatically adapts when new capabilities are added.
    - **Given** a static HTML/CSS site with no auth, DB, backend API, or payments, **When** the profile is detected, **Then** `hasUI = true` and `hasRiskSurface = false`, marking `SEC` as `NotApplicable` and `QA` as `NeverRun`.
    - **Given** that same static site later adds Firebase Auth or `firestore.rules`, **When** Health Check, milestone close-out, or Release Check runs, **Then** `hasRiskSurface` updates to `true` and `SEC` automatically promotes from `NotApplicable` to `NeverRun` (even if previously marked permanent `N/A` for being static).
    - **Given** a user-edited override in `docs/FLOW_STATUS.md` (for a capability that did not newly appear), **When** the profile refreshes, **Then** the user's override and rationale are preserved.
  - [ ] **`RDY-REQ-03` — Smart Risk-Scoped Staleness Detection (with Non-Git Fallback)**: Compute `Fresh` vs. `Stale` per gate using scoped Git diffs against `lastPassedCommit` (reusing `reliability-loop.md` § Risk zones), falling back cleanly to file modification dates and `slicesSincePass` when Git is absent, so that minor cosmetic edits never trigger false security alarms while real risk or UI changes always flag re-checks.
    - **Given** `SEC` passed at commit `C1` and only a CSS/copy file changed in `C2`, **When** readiness is evaluated, **Then** `SEC` remains `Fresh` (`Ready`).
    - **Given** `SEC` passed at commit `C1` and an auth file, `firestore.rules`, payment handler, deploy config, or `package.json` dependency changed in `C2`, **When** readiness is evaluated, **Then** `SEC` transitions to `Stale` (`Needs re-check`) and lists the changed risk path(s).
    - **Given** `QA` passed at commit `C1` and a mapped `SCR-xxx` screen or core logic file changed in `C2`, **When** readiness is evaluated, **Then** `QA` transitions to `Stale`.
    - **Given** `REF` passed at `C1` and `3` slices have shipped since, **When** readiness is evaluated, **Then** `REF` remains `Fresh`; **When** the `4th` slice ships, **Then** `REF` transitions to `Stale`.
    - **Given** a project without Git (`hasGit = false`), **When** readiness is evaluated, **Then** staleness uses file modification timestamps since `lastRunDate` plus `slicesSincePass` and labels the table `"date-only freshness (no Git)"`.
  - [ ] **`RDY-REQ-04` — Verified Pass Criteria (Blocker Enforcement)**: Require zero unresolved high-severity blockers before stamping any required gate `Fresh`, so that `Report Only` runs with open Critical holes or failed QA journeys never produce a false green checkmark.
    - **Given** `/flow-security-audit` completes with `>= 1` unresolved `Critical` or `High` finding (including `Report Only`), **When** it stamps `docs/FLOW_STATUS.md`, **Then** `SEC` is stamped `Failed` (`Blocked`) with the open blocker count—never `Fresh`.
    - **Given** `/flow-security-audit` completes with `0` unresolved `Critical`/`High` findings and `2` `Medium`/`Low` items deferred in `docs/security-history.md` with rationale and review dates, **When** it stamps `docs/FLOW_STATUS.md`, **Then** `SEC` is stamped `Fresh`.
    - **Given** `/flow-qa` completes with `>= 1` `Fail` or `Human-Failed` journey, **When** it stamps `docs/FLOW_STATUS.md`, **Then** `QA` is stamped `Failed`; with `0` failed journeys, `QA` is stamped `Fresh`.
    - **Given** `/flow-refactor-audit` completes with `>= 1` unresolved `P0` or `P1` confirmed defect, **When** it stamps `docs/FLOW_STATUS.md`, **Then** `REF` is stamped `Failed`; with `0` open `P0`/`P1` defects (even if `P2`/`P3` items are deferred with rationale), `REF` is stamped `Fresh`.
    - **Given** `/flow-spec-check` Mode 2 completes with `>= 1` high-severity spec/code drift finding, **When** it stamps `docs/FLOW_STATUS.md`, **Then** `SPEC` is stamped `Failed`; with `0` high-severity drift findings, `SPEC` is stamped `Fresh`.
  - [ ] **`RDY-REQ-05` — Brownfield Conservative Seeding, `BACKLOG.md` Surfacing & 9-Plugin On-Demand View**: Bootstrap `docs/FLOW_STATUS.md` safely on existing repos without discarding prior audit history, surface missing/stale required gates in `docs/BACKLOG.md`, and support on-demand readiness inspection inside the existing 9 plugins, so that existing projects adopt tracking smoothly without adding a 10th command.
    - **Given** an existing project with `docs/security-history.md` and `docs/audit-history.md` but no `docs/FLOW_STATUS.md`, **When** `/flow-project-map` Mode 3 (or Release Check) initializes the ledger, **Then** it seeds prior dates/tags conservatively—marking gates `Stale` if scoped files changed since that date/tag (or `Fresh` if untouched and 0 open Critical/High/P0/P1 items remain), and marking unrecorded applicable gates `NeverRun`.
    - **Given** `docs/FLOW_STATUS.md` is accidentally deleted mid-project, **When** any readiness check runs, **Then** it recovers by recreating and conservatively re-seeding `docs/FLOW_STATUS.md` without crashing or editing app code.
    - **Given** any required gate is `NeverRun`, `Failed`, or `Stale`, **When** `docs/BACKLOG.md` is regenerated during `/flow-project-map` Mode 3, **Then** missing/failed/stale required gates appear in `docs/BACKLOG.md` (with `Failed` / stale `SEC` in bucket `①` and other missing/stale required gates in bucket `②` or a compact Readiness Summary at top).
    - **Given** the user asks *"what's left before release?"* or runs `/flow-project-map` Mode 3, **When** the agent responds, **Then** it prints the plain-language traffic-light readiness table from `docs/FLOW_STATUS.md` (refreshing staleness read-only) without requiring a 10th plugin.

- **`Next (Slice 2 — Hard Pre-Release Gate, Waivers & Milestone Cards)`**:
  - [ ] **`RDY-REQ-06` — Hard Pre-Release Gate in `/flow-qa` Mode 4 Release Check**: Coordinate directly with `REL-REQ-24` (`/flow-qa` Mode 4) so that placing a `ready-*` local tag requires every applicable required gate to be `Fresh` or explicitly `Waived`, preventing accidental launches with skipped or stale sweeps.
    - **Given** a **first go-live** Release Check where `SEC` has never run (or only ran Mode 2, never Mode 3), **When** `/flow-qa` Mode 4 evaluates readiness, **Then** it blocks placing the `ready-*` tag, prints the readiness table highlighting `SEC (Mode 3 required for first go-live)`, and offers to run the missing sweep or record an explicit 1-release waiver.
    - **Given** a **later minor release** (a prior `live-*` tag exists and Mode 3 previously passed) where narrow risk-zone files changed since the last pass, **When** `/flow-security-audit` Mode 2 passes on the changed risk scope with `0` open Critical/High findings, **Then** `SEC` becomes `Fresh` and Mode 4 allows placing the `ready-*` tag without forcing a full Mode 3 re-run.
    - **Given** all applicable required gates are `Fresh` (or explicitly `Waived`) and `REL-REQ-24` deploy checks pass, **When** Mode 4 completes, **Then** the `ready-*` tag is placed normally and `docs/CHANGELOG.md` includes a compact readiness summary (including any active waivers).
  - [ ] **`RDY-REQ-07` — Two-Tier Auditable Waivers**: Support permanent `N/A` waivers for genuine profile mismatches and expiring 1-release `Accepted Risk` waivers for temporary overrides, so that edge-case projects are never deadlocked while temporary risk skips cannot silently become permanent.
    - **Given** the user marks an inapplicable gate `Not applicable` with a 1-line reason, **When** saved to `docs/FLOW_STATUS.md`, **Then** it persists across releases as `permanent-na` unless newly added project capabilities trigger auto-re-activation (`RDY-REQ-02`).
    - **Given** the user overrides a `NeverRun`, `Failed`, or `Stale` required gate at Release Check, **When** confirmed via explicit prompt, **Then** the agent requires a plain-language 1-line reason, records `waiverKind: one-release-risk` + reason + `waiverReleaseTag` in `docs/FLOW_STATUS.md`, logs the accepted risk in `docs/CHANGELOG.md`, and allows the `ready-*` tag for that single release.
    - **Given** a release with a `one-release-risk` waiver is later confirmed live (`"it's live"`) or a subsequent Release Check starts on a newer commit, **When** readiness is next evaluated, **Then** the expired waiver automatically resets the gate to `Stale` (or `NeverRun` if never passed) and blocks again until resolved or explicitly re-waived.
  - [ ] **`RDY-REQ-08` — Interactive Clickable Milestone Prompt Cards (2 Triggers + Snooze)**: Surface an interactive clickable Milestone Prompt Card at `/flow-plan` close-out strictly on 2 milestone boundaries so major sweeps are never forgotten mid-project while ordinary build cycles remain lightweight.
    - **Given** `/flow-plan` completes a slice close-out and `REF.slicesSincePass >= 4` (and `pit-stop` is not snoozed for this threshold), **When** close-out finishes, **Then** a clickable Milestone Prompt Card appears offering: `Run /flow-refactor-audit Mode 2 (Pit-Stop) next`, `Snooze until next milestone (+4 slices)`, or `Remind at Release Check`.
    - **Given** `/flow-plan` checks off the final `[ ]` item in a spec's `Now (Slice 1 — MVP)` section and `>= 1` applicable required gate is `NeverRun`, `Failed`, or `Stale` (and `mvp-complete` is not snoozed), **When** close-out finishes, **Then** a clickable Milestone Prompt Card lists the missing/stale gates and offers: launching/starting the highest-priority missing sweep (Security first, then QA, Refactor, Spec Drift, Map), `Snooze until Release Check`, or `Keep building`.
    - **Given** the user clicks `Snooze` on a Milestone Prompt Card, **When** the next slice or tweak completes before the snooze expires, **Then** the Milestone Prompt Card does NOT repeat.
    - **Given** an ordinary `/flow-plan` cycle where `REF.slicesSincePass < 4` and `Now` slices are not yet all checked `[x]`, **When** close-out runs, **Then** zero Milestone Prompt Cards appear (cycle stays at 2 cards).

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`RDY-NFR-01` — Plain Language**
  - **Description**: Status tables, milestone cards, and waiver prompts use everyday outcome wording (`Ready`, `Never run`, `Needs re-check`, `Blocked`, `Not applicable`, `Accepted risk (this release)`) rather than internal enum names or Git jargon. *Why: target users act on clear warnings and ignore cryptic jargon.*
  - **Acceptance Criteria**: User-facing tables and card labels introduced by this spec use the Glossary plain labels and explain staleness in plain English (e.g., *"Needs re-check — `auth.ts` changed since last security pass"*).
- **`RDY-NFR-02` — Token Thrift, 9-Plugin Cap & Repo Size Hygiene**
  - **Description**: Keep the suite at 9 `flow-*` plugins with zero new always-on rules; store canonical ledger/staleness rules once in `plugins/flow-spec-check/rules/reliability-loop.md` and keep `docs/FLOW_STATUS.md` strictly on-demand in `docs/PROJECT_MAP.md`. *Why: always-on token growth slows every chat and violates repo hygiene caps.*
  - **Acceptance Criteria**: `scripts/validate-suite.ps1` passes with 0 errors; all `AGENTS.md` files stay within existing line/byte caps (`flow-spec-check/rules/AGENTS.md <= 10` lines, others `<= 40` lines); `SKILL.md` descriptions stay `<= 280` chars; `reliability-loop.md` description stays `<= 180` chars; total `plugins/flow-*` count remains `9`.
- **`RDY-NFR-03` — Prompt Budget Discipline**
  - **Description**: Ordinary daily `/flow-plan` cycles add zero extra `ask_question` cards; Milestone Prompt Cards (`RDY-REQ-08`) fire exclusively on the 2 defined milestone triggers and honor snooze state. *Why: preserves the suite's anti-fatigue standard while honoring explicit user preference for milestone prompts.*
  - **Acceptance Criteria**: Walking a normal mid-MVP `/flow-plan` cycle (`slicesSincePass < 4`) shows exactly 2 cards (Approve, Close-out); walking a post-snooze cycle shows zero Milestone Prompt Cards.
- **`RDY-NFR-04` — Non-Destructive Read-Only Inspection & Recovery**
  - **Description**: Checking readiness, refreshing staleness, or viewing `docs/FLOW_STATUS.md` never modifies application source code, preserves user overrides/waivers, and recovers gracefully if `docs/FLOW_STATUS.md` is missing or malformed. *Why: a safety tracker must never corrupt user work or deadlock a project.*
  - **Acceptance Criteria**: Readiness checks touch only `docs/FLOW_STATUS.md` (and `docs/BACKLOG.md` during Health Check); deleting `docs/FLOW_STATUS.md` results in clean conservative regeneration on the next check.
- **`RDY-NFR-05` — Pressure-Tested Behavior & Suite Docs Sync**
  - **Description**: Add Skill-TDD RED -> GREEN pressure scenarios in `docs/skill-tdd-playbook.md` for critical guardrails (blocking `ready-*` on stale/missing `SEC`, refusing `Fresh` on `Report Only` with open Criticals, auto-reopening permanent `N/A` when auth is added, and honoring milestone snooze), and sync `README.md`, `docs/PROJECT_MAP.md`, `docs/ai-development-playbook.md`, and showcase docs. *Why: skill instructions that aren't pressure-tested are easily rationalized away by agents under deadline pressure.*
  - **Acceptance Criteria**: At least 4 Skill-TDD scenarios are logged RED -> GREEN in `docs/skill-tdd-playbook.md` before `PushToGlobal`; `validate-suite.ps1` passes and suite docs accurately describe `docs/FLOW_STATUS.md`.

---

## 5. Domain Knowledge, External Data Sources & References
- **Related Suite Specs**:
  - `docs/specs/flow-reliability-loop-requirements.md` (`REL-REQ-09` `docs/BACKLOG.md`, `REL-REQ-24` unbuilt Slice 5 `/flow-qa` Mode 4 Release Check, `REL-NFR-02`, `REL-NFR-03`, `REL-NFR-07`).
  - `docs/specs/flow-security-audit-requirements.md` (Modes 1–3, `docs/security-history.md`).
  - `docs/specs/flow-qa-requirements.md` (Modes 1–3, production hard block).
  - `docs/specs/flow-refactor-audit-requirements.md` (Modes 1–3, `docs/audit-history.md`).
  - `docs/specs/flow-spec-check-requirements.md` (Mode 2 drift check).
  - `docs/specs/flow-project-map-requirements.md` (Mode 3 Health Check, Smart Doc Index).
- **Reusable Canonical Definitions**:
  - `plugins/flow-spec-check/rules/reliability-loop.md` § Risk zones (paths + diff keywords used for `SEC` staleness detection).

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale |
| :--- | :--- | :--- |
| Spec Home | Standalone spec (`docs/specs/flow-readiness-tracking-requirements.md`, prefix `RDY-*`) | Keeps skill-usage and pre-release readiness decoupled and traceable while cleanly referencing Reliability Loop integration points. |
| Tracking Mechanism | Automatic lightweight on-demand ledger (`docs/FLOW_STATUS.md`) with staleness detection | Closes blind spots from scattered/optional docs and prevents old passes from masking later risk-zone edits. |
| Required Pre-Release Gates | 5 profile-filtered gates: Security Audit (M3), Functional QA (M1/M2), Refactor Audit (M2/M3), Spec Drift (M2), Map & Save Guard (M3) | Covers security, runtime behavior, code health, spec alignment, and hygiene; avoids duplicating Mode 4's built-in Visual/A11y/Perf sweep. |
| Staleness Model | Smart risk-scoped staleness + Mode 2 refresh on later minor releases | Prevents false alarms on CSS/copy edits while guaranteeing security re-checks when auth/DB/rules/deps change. |
| Pass Criteria | Zero unresolved Critical/High/P0/P1/Fail blockers (Medium/Low deferrals allowed with rationale + review date) | Prevents `Report Only` runs with open Critical holes from turning green while staying practical for minor polish items. |
| Mid-Build Nudges | Interactive clickable Milestone Prompt Cards on 2 triggers (4+ slices Pit-Stop, MVP complete) + Snooze | Ensures key sweeps aren't passively ignored while keeping ordinary everyday build cycles at 2 cards. |
| Waivers | Permanent `N/A` (auto-reopens on capability growth) + 1-release expiring `Accepted Risk` waivers | Supports static/CLI repos without letting temporary risk overrides silently become permanent. |
| Command Surface | Stay at 9 plugins (`/flow-project-map` Mode 3, `/flow-qa` Mode 4, `BACKLOG.md`) | Preserves suite simplicity and zero extra always-on routing overhead. |
| Brownfield Adoption | Conservative seeding from existing `security-history.md` & `audit-history.md` | Respects already-completed audits on existing projects while honestly flagging stale scopes. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None.

### Unconfirmed Assumptions
- Default ledger filename is `docs/FLOW_STATUS.md` (human-readable Markdown, registered in `docs/PROJECT_MAP.md` Smart Doc Index, on-demand only).
- Slice 1 (`RDY-REQ-01`–`05`) can ship immediately standalone; Slice 2 (`RDY-REQ-06`–`08`) coordinates with—or ships alongside—unbuilt Reliability Loop Slice 5 (`REL-REQ-24` `/flow-qa` Mode 4 Release Check).

### Pending Research
- None.

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-17 | `v1.0` | Initial specification created via `/flow-discuss-design`: 8 functional requirements (`RDY-REQ-01`–`08`) and 5 non-functional requirements (`RDY-NFR-01`–`05`) across 2 vertical slices covering `docs/FLOW_STATUS.md`, auto-detected project profiles, smart risk-scoped staleness, verified pass criteria, brownfield seeding, hard Mode 4 Release Check gating, two-tier waivers, and 2-trigger Milestone Prompt Cards. |