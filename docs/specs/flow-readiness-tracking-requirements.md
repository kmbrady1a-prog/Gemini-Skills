# Requirements Specification: `/flow-*` Project Skill Tracking & Pre-Release Readiness

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
The `/flow-*` suite spans 9 specialized skills across project mapping, design, spec checking, planning, research, debugging, refactoring, QA, and security. Security and functional QA sweeps (along with structural mapping/save-guard verification) are essential before shipping to real users, while refactoring and spec-drift sweeps guard long-term health and milestone quality.

Today, no single mechanism tracks which `/flow-*` skills were run on a project, whether prior passes remain fresh after later code or working-tree edits, or which required sweeps are still missing before release:
- Evidence is scattered across optional side-effect files (`docs/security-history.md`, `docs/audit-history.md`, optional `docs/qa/` exports; `/flow-spec-check` writes no project log).
- `docs/BACKLOG.md` (`REL-REQ-09`: consolidated prioritized backlog) surfaces overdue `SEC-`/`REF-` deferrals only from audits that *already ran*; if `/flow-security-audit` never ran, `BACKLOG.md` stays silent.
- The existing `/flow-qa` Mode 4 Release Check (`REL-REQ-24` in `plugins/flow-qa/skills/flow-qa/references/release-check.md`) verifies clean tree, deploy checklists, tests, save guard, and first-go-live accessibility/performance, **without** checking whether required prior sweeps (especially Security Audit Mode 3 and Functional QA Mode 1/2) ran and remain fresh.

As a result, a critical pre-release sweep (such as `/flow-security-audit` Mode 3) can be skipped purely through lack of attention.

- **Target Users (3-Line Profile)**:
  - **Who**: Solo developers and AI-assisted builders using the `/flow-*` suite across multi-session projects.
  - **What they already know / use**: `/flow-*` slash commands, Antigravity chats (frequently starting fresh chats per task), and Git + hosting platforms (with Git initialized via Day-0/close-out helpers).
  - **What they care about most**: Confidence that no critical pre-release step (especially security or QA) was accidentally skipped, without adding daily bureaucracy, dirty-tree tag blockers, or prompt fatigue.

### Goals
- Automatically track verified `/flow-*` skill completions and detect whether prior passes remain fresh across committed, uncommitted, and rewritten Git history.
- Adapt required pre-release gates automatically to project capabilities (UI, risk surface, living specs) while supporting editable overrides and auditable waivers.
- Surface missing, failed, or stale sweeps at true build milestones (via interactive Milestone Prompt Cards with snooze) and in a top **Readiness Summary** in `docs/BACKLOG.md`.
- Integrate a hard pre-release gate into the existing `/flow-qa` Mode 4 Release Check (`release-check.md`) that blocks `ready-*` tags when an essential gate (`SEC`, `QA`, `MAP`) is missing/stale or any gate is `Failed`, unless explicitly waived with a non-empty reason committed before tagging.
- Keep the suite lean and under strict byte caps: stay at 9 plugins, add zero always-on rules, and keep `docs/FLOW_STATUS.md` strictly on-demand.

### Explicit Non-Goals / Deferred Scope
- Adding a 10th `/flow-*` slash command (such as `/flow-status`): readiness views route through `/flow-project-map` Mode 3, `/flow-qa` Mode 4, `docs/BACKLOG.md`, and natural prompts (*"what's left before release?"*).
- Hard-gating `/flow-qa` Mode 3 (Visual, Accessibility & Performance sweep) as a separate prerequisite: kept **Recommended** because `release-check.md` already runs it on first go-live per `REL-REQ-24`.
- Building a separate non-Git `mtime` staleness engine: non-Git repos show recorded timestamps + the suite's existing Git-init prompt, while Release Check (`release-check.md`) and diff-based staleness require Git.
- Cloud CI dashboards, multi-reviewer approval workflows, or automated deployments.
- Modifying imported upstream plugins (`deep-research`, `gemini-frontend-design`, `floorplan`).

### Anti-Goals
- False sense of security: treating an old or narrow pass as fresh after auth/DB/payments/uncommitted files changed, or treating a `Report Only` run (read-only audit producing findings without applying fixes) with open Critical/High findings as passed.
- Prompt fatigue or broken Git hygiene during everyday cycles (no dirty `docs/FLOW_STATUS.md` leftovers blocking `release-check.md`, and zero milestone cards on ordinary mid-slice cycles or after snoozing).
- Token and byte bloat in always-on rules (`AGENTS.md`, `SKILL.md + rules/*.md`, and rule `description` caps verified by `scripts/validate-suite.ps1`).

### Hard Boundaries & Confirmation Gates
- **Never**:
  - Stamp any gate `Fresh` without observed qualifying-mode output meeting 0-blocker pass criteria on clean/audited scope.
  - Auto-waive a blocked pre-release gate without explicit user confirmation and a non-empty 1-line reason.
  - Edit application source code or dirty the Git tree during read-only readiness inspection (`"what's left before release?"`).
  - Exceed `scripts/validate-suite.ps1` caps (`SKILL.md + rules/*.md <= 134,066` bytes, `AGENTS.md <= 8,542` bytes, `PROJECT_MAP.md <= 200` lines, rule `description <= 180` chars, `SKILL.md` `description <= 280` chars).
- **Never without my yes**:
  - Waiving/overriding a blocked or `NeverRun`/`Stale` gate at Release Check (cancelling or leaving the reason blank keeps the release blocked).
  - Changing user-edited project profile overrides or permanent `N/A` waivers (except automatic capability re-activation on newly added risk/UI/spec surface).

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Native Antigravity plugins in `Gemini-Skills` (`plugins/flow-*/`: `SKILL.md`, `references/`, `rules/`), validated by `scripts/validate-suite.ps1` and deployed via `scripts/sync-plugins.ps1 -Direction PushToGlobal` *(mirror local repo changes to global plugins)*.
- **Stack / Integration Context**:
  - **Segmented On-Demand Architecture (`Extraction` + `Segmentation`)**:
    - **Canonical Protocol Home (Excluded from `SKILL.md + rules/*.md` byte cap)**: Store the full schema, profile detection rules, staleness evaluation steps, brownfield seeding, and waiver workflow in a single on-demand reference file (`plugins/flow-project-map/skills/flow-project-map/references/readiness-ledger.md`). Cite it in 1 line from participating skills and add only a brief 1–2 line pointer in `plugins/flow-spec-check/rules/reliability-loop.md` (preserving `REL-REQ-11` no-duplication and staying within `reliability-loop.md`'s 180-char description budget). *Operational trade-off mitigated by `RDY-NFR-05`: an explicit file-read hop at skill completion could be skipped under context pressure unless verified by Skill-TDD pressure tests.*
    - **Persisted Facts vs. Live Derived Status**: `docs/FLOW_STATUS.md` persists **only** recorded pass facts (`commit`, `timestamp`, `mode`, `openBlockers`, `summary`, `hasFullSecurityPass`), `ProjectProfile` & `userOverrides`, `Waivers`, `MilestoneSnooze`, and `slicesSincePass` (written strictly on qualifying skill completion, slice close-out, `"it's live"`, or explicit waiver/repair). **Live status** (`Fresh` vs. `Stale` vs. `Failed`) is evaluated dynamically in memory from Git diffs/working tree without dirtying `docs/FLOW_STATUS.md` during read-only status queries.
  - **Self-Stamping & Clean-Tree Commit Ordering**:
    - Participating skills (`/flow-security-audit`, `/flow-qa`, `/flow-refactor-audit`, `/flow-spec-check` Mode 2, `/flow-project-map` Mode 3) update their write allowlists to permit `docs/FLOW_STATUS.md`.
    - `/flow-plan` increments `slicesSincePass` for completed `[x]` slices *before* committing its close-out working checkpoint so `git status --porcelain` stays clean; `/flow-qa` Mode 4 updates `docs/FLOW_STATUS.md` / `docs/CHANGELOG.md` for waivers or `"it's live"` and commits them cleanly *before* `release-check.md` §1 verifies empty working tree and places `ready-*`.
  - **Visibility & Existing Mode 4 Hook**: Registers `docs/FLOW_STATUS.md` as on-demand in `docs/PROJECT_MAP.md` Smart Doc Index, surfaces a top **Readiness Summary** in `docs/BACKLOG.md`, refreshes via `/flow-project-map` Mode 3, and integrates directly into the existing `/flow-qa` Mode 4 playbook (`plugins/flow-qa/skills/flow-qa/references/release-check.md`, `REL-REQ-24`).
- **Languages & Regions**: No *(developer-facing English Antigravity skill suite; not a localized end-user UI)*.

### System / Workflow Diagrams

```mermaid
stateDiagram-v2
    [*] --> NotApplicable: Profile N/A or permanent N/A waiver
    [*] --> NeverRun: Applicable by profile
    NotApplicable --> NeverRun: Risk-zone / UI / Spec capability added
    NeverRun --> NotApplicable: Capability removed or permanent N/A
    Fresh --> NotApplicable: Capability removed or permanent N/A
    NeverRun --> Fresh: Qualifying pass (0 blockers, clean scope)
    NeverRun --> Failed: Run completed with open Critical/High/P0/P1/Fail
    Fresh --> Failed: Re-run uncovers open blockers
    Stale --> Failed: Re-run uncovers open blockers
    Failed --> Fresh: Blockers fixed & re-verified
    Fresh --> Stale: Scoped diff/dirty files/rebase/slices >= 4
    Stale --> Fresh: Full changed scope re-verified & passes
    NeverRun --> Waived: Explicit 1-release waiver (reason logged)
    Stale --> Waived: Explicit 1-release waiver (reason logged)
    Failed --> Waived: Explicit 1-release waiver (reason logged)
    Waived --> Failed: Waiver expires & openBlockers > 0
    Waived --> NeverRun: Waiver expires & never passed
    Waived --> Stale: Waiver expires & previously passed (0 blockers)
```

```mermaid
flowchart LR
    A["Qualifying Skill Finishes"] -->|"verified result + clean audited scope"| B["Persist Facts in docs/FLOW_STATUS.md"]
    C["Committed / Dirty Diffs or Slice +1"] -->|"read-only live evaluation"| D{"Evaluate Live State"}
    B --> D
    D --> E["Top Readiness Summary in docs/BACKLOG.md & Mode 3 View"]
    D --> F["/flow-plan Close-Out Milestone Check (2 triggers + snooze)"]
    D --> G["/flow-qa Mode 4 (release-check.md)"]
    G -->|"SEC/QA/MAP Fresh or Waived & 0 Failed gates"| H["Commit Waiver/Changelog Cleanly -> Allow ready-* Tag"]
    G -->|"Essential Missing/Stale or Any Gate Failed"| I["Block ready-* Tag (Run Sweep or Record 1-Release Waiver)"]
```

---

## 3. Functional Requirements, Key Entities & Vertical Slices

### Glossary (Plain-Language Status & Suite Terms)
| Term / Internal Status | Plain Label / Inline Meaning | Rule / Context |
| :--- | :--- | :--- |
| `Fresh` | **Ready** | Qualifying pass with `0` unresolved blockers (`Critical`/`High`/`P0`/`P1`/`Fail`), and zero scoped committed, dirty, or untracked changes since `lastPassedCommit`. |
| `NeverRun` | **Never run** | Applicable gate has no qualifying pass on record yet. |
| `Stale` | **Needs re-check** | Passed previously (`openBlockers == 0`), but scoped files (including dirty/untracked edits), rewritten/missing commit hash, or `>= 4` slices occurred since. |
| `Failed` | **Blocked (open findings)** | Highest status precedence (overrides `Stale`): last run left unresolved `Critical`/`High`/`P0`/`P1`/`Fail` blockers. |
| `NotApplicable` | **Not applicable** | Outside detected project profile or user-marked `permanent-na` (auto-reopens to `NeverRun` if capability is added). |
| `Waived` | **Accepted risk (this release)** | Temporary `one-release-risk` override with non-empty 1-line reason; resets on live release confirmation (`"it's live"`) or newer release check. |
| **Save guard** | Pre-commit/branch-protection hook & `reliability-loop.md` § Save guard check | Verified by `/flow-project-map` Mode 3 / `release-check.md` to ensure risky deletions/direct pushes are guarded. |
| **`SCR-xxx`** | Screen IDs registered in `docs/PROJECT_MAP.md` | Canonical screen map used to scope `/flow-qa` functional and visual checks. |
| **`Report Only`** | Audit run mode reporting findings without editing code | Used in `/flow-security-audit` & `/flow-refactor-audit`; still stamps `Failed` if Critical/High/P0/P1 blockers exist. |
| **`Human-Failed`** | User-reported failure on a live `/flow-qa` manual journey check | Treated identically to automated `Fail` when computing `QA` `openBlockers`. |
| **`live-*` tag** | Local/annotated Git tag recorded when user confirms `"it's live"` | Separates first go-live from later minor releases in `release-check.md` §2 & §4. |
| **`Skill-TDD RED -> GREEN`** | Pressure-testing a skill/rule against adversarial agent rationalizations in `docs/skill-tdd-playbook.md` | Required before deploying suite behavior edits (`PushToGlobal`). |

### Key Entities & Rules *(Compact Inline Constraints)*
| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Transition Rules |
| :--- | :--- | :--- | :--- |
| `ProjectProfile` | `hasUI` (req bool), `hasRiskSurface` (req bool), `hasSpecs` (req bool), `hasGit` (req bool), `lastDetected` (req ISO-8601), `userOverrides` (nullable map of `field -> {value, reason}`) | Reuses `flow-project-map` UI/spec detection & `flow-security-audit` manifest detection | Re-checked at Health Check, milestone close-out, and Release Check; newly added capability flips `NotApplicable -> NeverRun` (even overriding `permanent-na`); removed capability flips `NeverRun`/`Fresh` -> `NotApplicable`. |
| `SkillGateRecord` | `gateId` (req), `tier` (req), `qualifyingModes` (req), `hasFullSecurityPass` (bool, req for `SEC`), `lastPassedCommit` (nullable), `lastFullPassCommit` (nullable), `lastPassedTimestamp` (nullable ISO-8601), `lastPassedMode` (nullable), `lastAuditedScope` (nullable), `slicesSincePass` (req int >= 0), `openBlockers` (req int >= 0), `resultSummary` (nullable <= 160 chars), `waiverKind` (nullable), `waiverReason` (nullable <= 200 chars), `waiverReleaseTag` (nullable) | `gateId: SEC \| QA \| REF \| SPEC \| MAP`; `tier: ReleaseBlocker \| MilestoneTracked`; `waiverKind: permanent-na \| one-release-risk`; computed live status: `NeverRun \| Fresh \| Stale \| Failed \| NotApplicable \| Waived` | Stamps pass facts ONLY when qualifying mode finishes cleanly (`openBlockers == 0`) over full changed scope; `Failed` takes precedence over `Stale`; expired `one-release-risk` restores `Failed` (`openBlockers > 0`), `NeverRun` (`lastPassedCommit == null`), or `Stale`. |
| `MilestoneSnooze` | `trigger` (req), `snoozedAtSliceCount` (req int >= 0), `snoozedUntil` (req) | `trigger: pit-stop \| mvp-complete`; `snoozedUntil: next-milestone \| next-slice \| release-check` | Suppresses repeat Milestone Prompt Card until threshold advances (`+4` slices for `pit-stop`, next `[x]` slice/release check for `Keep building`, or Release Check); clears automatically when `REF` passes (`openBlockers == 0`). |

### Required Gate Matrix (Filtered by Project Profile)
| Gate ID | Skill & Enforcement Tier | Profile Trigger | Qualifying Modes & First Go-Live Floor | Live Staleness Trigger | Later-Release Refresh |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `SEC` | `/flow-security-audit` (**`ReleaseBlocker`**) | `hasRiskSurface = true` (auth, DB, APIs, payments, user data, security rules) | **Qualifying**: Mode 2 or Mode 3 (NEVER Mode 1). **First go-live**: **Mode 3** required. | `reliability-loop.md` § Risk zones + `firestore.rules`/`storage.rules`/auth/deploy config + dependency manifests (`package.json` dependency diff, lockfiles, `pubspec.yaml`—excluding non-dep script/copy edits) changed in `lastPassedCommit..HEAD` OR dirty/untracked files OR missing/rebased commit hash OR newly added risk surface | **Mode 2** covering **all** changed risk paths since `lastFullPassCommit` / `lastPassedCommit` (requires **Mode 3** again if a new major risk capability like payments/auth was added post-launch) |
| `QA` | `/flow-qa` (**`ReleaseBlocker`**) | `hasUI = true` (frontend/mobile UI framework, screen routes, or HTML entrypoints; excludes pure CLI/backend APIs) | **Qualifying**: **Mode 1** (Live Walkthrough) or **Mode 2** (E2E Suite) (NEVER Mode 3 visual-only alone). | Mapped `SCR-xxx` files, screen/component/router/UI-state files changed since `lastPassedCommit` OR dirty/untracked UI changes | Mode 1 or Mode 2 covering **all** changed `SCR-xxx` / UI flows |
| `MAP` | `/flow-project-map` (**`ReleaseBlocker`**) | Codebase exists (`>= 1` source/app module) | **Qualifying**: **Mode 3** (Health Check + save guard verified) (NEVER Mode 1/2 alone). | Structural paths added/moved/deleted in repo OR save guard missing/eroded | Mode 3 (`validate-suite` / mechanical map check + save guard) |
| `REF` | `/flow-refactor-audit` (**`MilestoneTracked`**; blocks `ready-*` ONLY if **`Failed`**) | Codebase exists (`>= 1` source/app module) | **Qualifying**: **Mode 2** (Pit-Stop) or **Mode 3** (Deep Overhaul) (NEVER Mode 1 targeted-only alone). | `slicesSincePass >= 4` (once code exists; `0` on pure spec-only Day-0 repos) | Mode 2 (Pit-Stop) |
| `SPEC` | `/flow-spec-check` (**`MilestoneTracked`**; blocks `ready-*` ONLY if **`Failed`**) | `hasSpecs = true` (`docs/specs/*-requirements.md`) | **Qualifying**: **Mode 2** (Spec-vs-Code Drift Check) (NEVER Mode 1 or Mode 3 alone). | Any `docs/specs/*-requirements.md` modified OR a new spec slice checked `[x]` since `lastPassedCommit` (exempts routine bugfix edits) | Mode 2 |

*(**Recommended / Non-Blocking**: `/flow-qa` Mode 3 Visual/A11y/Perf [runs in `release-check.md` on first go-live per `REL-REQ-24`], `/flow-spec-check` Mode 1 pre-code stress test, `/flow-security-audit` Mode 1 design threat model. **Situational / Not Stored as Ledger Gates**: `/flow-discuss-design`, `/flow-plan`, `/flow-debug`, `/flow-research-resolve` — excluded from `docs/FLOW_STATUS.md` rows to prevent unbounded table growth.)*

### `docs/FLOW_STATUS.md` Canonical Format (`RDY-REQ-01`)
Fixed human-editable + deterministic Markdown sections (no arbitrary schema drift):
1. `## Project Profile` (table of `hasUI`, `hasRiskSurface`, `hasSpecs`, `hasGit`, `lastDetected`, and `User Overrides` rows with explicit values + reasons).
2. `## Gate Passes (Recorded Facts)` (fixed columns: `Gate | Last Full Mode | Last Pass Mode | Timestamp (ISO-8601) | Pass Commit | Open Blockers | Slices Since Pass | Audited Scope | Summary`).
3. `## Waivers & Milestone Snooze` (fixed columns for `Gate/Trigger | Kind | Reason | Release Tag | Snoozed At Slice | Snoozed Until`).
4. `## History / Notes` (optional brief non-parsed lines; parser ignores unknown note lines and preserves `Project Profile` overrides and `Waivers` on repair).

### Iterative Vertical Slices (`Now / Next / Later`)

- **`Now (Slice 1 — Ledger, Profile, Dynamic Staleness & On-Demand Visibility)`**:
  - [ ] **`RDY-REQ-01` — On-Demand Skill Ledger (`docs/FLOW_STATUS.md`), Qualifying Modes & Atomic Stamping**: Maintain `docs/FLOW_STATUS.md` using the fixed schema above, documented in on-demand `plugins/flow-project-map/skills/flow-project-map/references/readiness-ledger.md` (with a 1–2 line pointer in `reliability-loop.md`), so tracked skills persist pass facts cleanly without violating Git hygiene or skill allowlists.
    - **Given** a skill finishes in a **qualifying mode** (`SEC` M2/M3, `QA` M1/M2, `REF` M2/M3, `SPEC` M2, `MAP` M3), **When** it completes, **Then** its write allowlist permits updating `docs/FLOW_STATUS.md` with ISO-8601 timestamp, mode, clean `HEAD` commit hash (`hasFullSecurityPass` preserved independently for `SEC`), `openBlockers`, audited scope, and summary, resetting `slicesSincePass` to `0` **only** when `openBlockers == 0` (leaving `slicesSincePass` unchanged when `Failed`), and **never** stamping `Fresh` if audited scope has uncommitted dirty changes.
    - **Given** a `/flow-plan` cycle closes out and marks a slice `[x]` (once application code exists beyond pure Day-0 docs), **When** the working checkpoint commits, **Then** `slicesSincePass` increments idempotently (once per completed slice/commit, safe on close-out retries) **and** `docs/FLOW_STATUS.md` is staged inside that close-out checkpoint commit so `git status --porcelain` stays empty.
    - **Given** `docs/FLOW_STATUS.md` is created for the first time, **When** `docs/PROJECT_MAP.md` exists, **Then** `docs/FLOW_STATUS.md` is registered as an on-demand row in the Smart Doc Index (`"Read ONLY When: checking release readiness, running Health Check, or stamping a completed sweep"`).
  - [ ] **`RDY-REQ-02` — Auto-Detected, Editable Project Profile & Capability Re-Activation**: Reuse `flow-project-map` UI/spec detection and `flow-security-audit` manifest detection to set `hasUI`, `hasRiskSurface`, `hasSpecs`, and `hasGit`, auto-adapting active gates whenever capabilities are added or removed.
    - **Given** a static HTML/CSS site (no auth, DB, APIs, or payments) or a pure backend CLI tool (with `package.json` CLI/server deps only and no UI/HTML/screen modules), **When** profile detection runs, **Then** the static site gets `hasUI = true, hasRiskSurface = false` (`SEC = NotApplicable, QA = NeverRun`), while the pure CLI/backend API gets `hasUI = false` (`QA = NotApplicable`).
    - **Given** that static site later adds Firebase Auth, `firestore.rules`, or payment/DB code, **When** Health Check, milestone close-out, or Release Check runs, **Then** `hasRiskSurface` flips to `true`, `SEC` automatically promotes from `NotApplicable` to `NeverRun` (even overriding a prior `permanent-na` reason tied to being static), and post-launch additions flag **Mode 3** as required again.
    - **Given** a user override in `## Project Profile` whose underlying capability did not newly appear, **When** profile detection refreshes, **Then** the user's override and rationale remain intact; if an auto-detected capability disappears cleanly (no overrides blocking), its gate flips to `NotApplicable`.
  - [ ] **`RDY-REQ-03` — Read-Only Live Staleness Evaluation (Committed, Dirty, Untracked & Rebased History)**: Compute live `Fresh` vs. `Stale` vs. `Failed` **dynamically in memory** (without mutating `docs/FLOW_STATUS.md` on disk during status queries) across committed diffs, dirty working-tree/untracked files, and rewritten Git history, with full-scope enforcement.
    - **Given** `SEC` passed at commit `C1` and only CSS/copy or `package.json` `scripts`/`description` edits occurred in `C2`, **When** readiness is evaluated, **Then** `SEC` stays `Fresh` (`Ready`).
    - **Given** `SEC` passed at `C1` and risk files (`reliability-loop.md` § Risk zones, rules, auth/deploy config, or `dependencies`/`devDependencies` / lockfiles) changed in `C2`, sit uncommitted (`git diff HEAD`), exist as untracked new risk files, or `C1` is missing after rebase/amend/squash, **When** readiness is evaluated, **Then** `SEC` evaluates dynamically as `Stale` (`Needs re-check`) listing the changed path(s) or missing base commit.
    - **Given** `auth.ts`, `payments.ts`, and `firestore.rules` all changed since `C1` and `/flow-security-audit` Mode 2 audits only `auth.ts`, **When** Mode 2 finishes, **Then** `lastAuditedScope` records the partial scope while `SEC` remains `Stale` for `payments.ts` and `firestore.rules` until all changed risk paths (or all changed `SCR-xxx`/UI flows for `QA`) are audited cleanly.
    - **Given** a project without Git (`hasGit = false`), **When** readiness is evaluated, **Then** status uses recorded ISO-8601 `lastPassedTimestamp` + `slicesSincePass`, displays the suite's existing Git-init offer, and clearly states `"Git required for diff freshness & release tagging"` (no bespoke `mtime` engine).
  - [ ] **`RDY-REQ-04` — Verified Pass Criteria (Blocker Enforcement)**: Enforce zero unresolved severe blockers and objective `SPEC` drift rules before recording clean pass facts, so `Report Only` runs with critical holes never turn green.
    - **Given** `/flow-security-audit` (`SEC` M2/M3), `/flow-qa` (`QA` M1/M2), or `/flow-refactor-audit` (`REF` M2/M3) finishes with `>= 1` unresolved `Critical`/`High` finding, `Fail`/`Human-Failed` journey, or `P0`/`P1` defect (including `Report Only`), **When** recorded, **Then** `openBlockers` stores the exact unresolved count and live status stays `Failed` (`Blocked`)—higher precedence than `Stale`.
    - **Given** `/flow-security-audit` or `/flow-refactor-audit` completes with `0` open `Critical`/`High`/`P0`/`P1` findings and any `Medium`/`Low`/`P2`/`P3` items either fixed or explicitly deferred with rationale + review date in history logs (never silently dropped), **When** recorded, **Then** `openBlockers = 0` and live status evaluates `Fresh`.
    - **Given** `/flow-spec-check` Mode 2 finishes, **When** `>= 1` **Missing/Broken active `REQ-*`** or **Execution Floor violation** exists, **Then** `openBlockers` > `0` (`Failed`); when `0` Missing/Broken REQs or Floor violations exist, `openBlockers = 0` (`Fresh`).
  - [ ] **`RDY-REQ-05` — Conservative Brownfield Seeding, `BACKLOG.md` Top Readiness Summary & Read-Only Inspection**: Seed `docs/FLOW_STATUS.md` conservatively from `docs/security-history.md` and `docs/audit-history.md`, surface gaps in a dedicated top **Readiness Summary** in `docs/BACKLOG.md`, and support read-only natural queries within the 9-plugin cap.
    - **Given** an existing project with `docs/security-history.md` and/or `docs/audit-history.md` but no `docs/FLOW_STATUS.md`, **When** `/flow-project-map` Mode 3 or Mode 4 seeds the ledger, **Then** it matches tags or nearest commit on/before historical dates (defaulting `SEC`/`REF` to `Stale` if date-only or scoped files changed, `Fresh` only if commit-verified untouched with `0` open severe findings, and `NeverRun` for unrecorded `QA`/`SPEC`/`MAP`).
    - **Given** any `ReleaseBlocker` gate is `NeverRun`/`Failed`/`Stale` or any `MilestoneTracked` gate is `Failed`/overdue, **When** `docs/BACKLOG.md` regenerates during `/flow-project-map` Mode 3, **Then** a compact **`## Readiness Summary`** appears immediately above buckets `①`–`⑥` (leaving `② Unfinished Slice` strictly for `[ ]` spec slices per `backlog-template.md`), also adding `SEC` `Failed` / stale items to bucket `①`.
    - **Given** the user asks *"what's left before release?"* or runs `/flow-project-map` Mode 3, **When** inspecting readiness, **Then** live staleness refreshes **read-only in memory** (touching disk only if initializing/healing missing or malformed `docs/FLOW_STATUS.md`) and prints the plain-language traffic-light table.

- **`Next (Slice 2 — Mode 4 Release Check Integration, Two-Tier Waivers & Milestone Cards)`**:
  - [ ] **`RDY-REQ-06` — Hard Pre-Release Gate in `/flow-qa` Mode 4 (`release-check.md`)**: Extend `plugins/flow-qa/skills/flow-qa/references/release-check.md` (`REL-REQ-24`) before `ready-*` tagging so missing/stale essential gates or any `Failed` gate block launch cleanly while preserving clean working-tree rules.
    - **Given** a **first go-live** (`release-check.md` §2, no prior `live-*` tag) where any `ReleaseBlocker` (`SEC` requiring Mode 3, `QA` M1/M2, `MAP` M3) is `NeverRun`/`Stale`/`Failed`, OR where `REF`/`SPEC` is `Failed`, **When** Mode 4 runs, **Then** it blocks `ready-*`, prints the plain-language readiness table highlighting exact missing/stale/failed items, and offers running the sweep or recording an explicit `one-release-risk` waiver.
    - **Given** a **later release** (`live-*` tag exists, `hasFullSecurityPass = true`, no major new risk surface added) where `SEC` was updated via Mode 2 covering all changed risk paths with `0` blockers (keeping `hasFullSecurityPass = true`), **When** Mode 4 runs, **Then** `SEC` evaluates `Fresh` (`Ready`) without forcing a full Mode 3 re-run; if `REF` or `SPEC` is `NeverRun`/`Stale` with `0` blockers, Mode 4 prints an explicit **Advisory Checklist Warning** without blocking routine bugfix releases.
    - **Given** Mode 4 approves launch (with or without newly committed waivers) and creates/updates `docs/CHANGELOG.md` (creating it from minimal release notes if absent), **When** ready to place `ready-*`, **Then** any ledger/changelog edits are committed **first** so `git status --porcelain` is empty when `ready-*` is tagged, and `docs/CHANGELOG.md` summarizes gate statuses + active waivers.
  - [ ] **`RDY-REQ-07` — Two-Tier Auditable Waivers & `"it's live"` Expiration**: Support permanent `N/A` profile overrides and single-release `Accepted risk` waivers with strict non-empty validation and deterministic post-release expiration.
    - **Given** the user marks an inapplicable gate `permanent-na` with a non-empty 1-line reason, **When** saved, **Then** it persists across releases unless newly added repo capabilities re-activate it (`RDY-REQ-02`).
    - **Given** the user chooses to waive a blocked gate at Mode 4, **When** prompted for a 1-line reason, **Then** a blank/whitespace reason or cancelled prompt leaves `ready-*` **blocked**; a valid reason saves `waiverKind: one-release-risk` + reason + `waiverReleaseTag` in `docs/FLOW_STATUS.md`, logs it in `docs/CHANGELOG.md`, and commits cleanly before tagging `ready-*`.
    - **Given** the user later confirms `"it's live"` (`release-check.md` §4 Ready -> Live) OR starts a newer Mode 4 Release Check on a later release, **When** readiness runs, **Then** expired `one-release-risk` waivers automatically revert to **`Failed`** if `openBlockers > 0`, **`NeverRun`** if never passed, or **`Stale`** if previously passed (`0` blockers)—never masking open blockers as `Stale`.
  - [ ] **`RDY-REQ-08` — Interactive Clickable Milestone Prompt Cards (2 Combined Triggers + Snooze)**: Surface an interactive Milestone Prompt Card at `/flow-plan` close-out strictly on 2 milestone boundaries (merging dual triggers into 1 card), clearing snooze on pass and keeping ordinary build cycles at 2 cards.
    - **Given** `/flow-plan` completes a slice close-out (with `>= 1` source/app module) and `REF.slicesSincePass >= 4` (unsnoozed), **When** close-out finishes, **Then** a Milestone Prompt Card offers launching `/flow-refactor-audit` Mode 2 (Pit-Stop) (printing handoff prompt / next-step command), `Snooze until next milestone (+4 slices)`, or `Remind at Release Check`.
    - **Given** `/flow-plan` checks off the final `[ ]` item in **any** active spec's `Now (Slice 1...` section while `>= 1` applicable `ReleaseBlocker` (`SEC`/`QA`/`MAP`) or `Failed` gate is unready (unsnoozed), **When** close-out finishes, **Then** a single Milestone Prompt Card lists missing/stale/failed gates (merging with `Pit-Stop` into **1 card** if both triggers fire on the same close-out!) and offers starting the highest-priority sweep (`SEC -> QA -> MAP -> REF -> SPEC`), `Snooze until Release Check`, or `Keep building` (suppresses repeat `mvp-complete` prompts until the next slice milestone or Release Check).
    - **Given** the user clicks `Snooze` or `REF` passes cleanly before the snooze expires, **When** intermediate slices run (or `REF` completes `openBlockers == 0`), **Then** snooze prevents repeat cards during intermediate slices and clears automatically once `REF` passes cleanly.
    - **Given** an ordinary `/flow-plan` cycle (`REF.slicesSincePass < 4` and active `Now (Slice 1...` has remaining `[ ]`), **When** close-out runs, **Then** zero Milestone Prompt Cards appear (cycle stays at 2 cards).

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`RDY-NFR-01` — Plain Language**
  - **Description**: Status tables, milestone cards, and waiver prompts use everyday outcome wording (`Ready`, `Never run`, `Needs re-check`, `Blocked`, `Not applicable`, `Accepted risk (this release)`) rather than internal enum names or Git jargon. *Why: solo builders act on clear warnings and ignore cryptic jargon.*
  - **Acceptance Criteria**: User-facing outputs use Glossary plain labels and explain staleness in plain English (e.g., *"Needs re-check — `auth.ts` changed since last security pass"*).
- **`RDY-NFR-02` — Suite Byte Caps, Token Thrift & 9-Plugin Cap**
  - **Description**: Keep the suite at 9 `flow-*` plugins with zero new always-on rules, housing the full protocol in an on-demand `references/` file (`readiness-ledger.md`) so `SKILL.md + rules/*.md` stays well below `validate-suite.ps1`'s hardcoded byte budget. *Why: always-on bloat slows every chat and fails CI validation.*
  - **Acceptance Criteria**: `scripts/validate-suite.ps1` passes with `0` errors: `SKILL.md + rules/*.md <= 134,066` bytes, `flow-* AGENTS.md <= 8,542` bytes (`flow-spec-check/rules/AGENTS.md <= 10` lines, others `<= 40` lines), `SKILL.md` descriptions `<= 280` chars, `reliability-loop.md` description `<= 180` chars, total `plugins/flow-*` count remains `9`, and `docs/FLOW_STATUS.md` stays strictly on-demand in `docs/PROJECT_MAP.md`.
- **`RDY-NFR-03` — Prompt Budget Discipline**
  - **Description**: Ordinary daily `/flow-plan` cycles add zero extra `ask_question` cards; Milestone Prompt Cards (`RDY-REQ-08`) fire exclusively on the 2 milestone triggers, merge dual triggers, and honor snooze. *Why: prevents prompt fatigue while honoring milestone checks.*
  - **Acceptance Criteria**: Walking a normal mid-MVP `/flow-plan` cycle (`slicesSincePass < 4`) shows at most 2 cards (Approve, Close-out); dual-trigger boundary fires at most 1 combined Milestone Card; post-snooze cycle fires `0` Milestone Cards.
- **`RDY-NFR-04` — Non-Destructive Read-Only Inspection & Safe Malformed Recovery**
  - **Description**: Checking readiness or asking *"what's left before release?"* never modifies application code or dirties Git; malformed ledgers quarantine unparseable sections instead of wiping user overrides or waivers. *Why: a safety tracker must never corrupt user work or erase explicit waivers.*
  - **Acceptance Criteria**: Running `"what's left before release?"` leaves `git status --porcelain` clean and edits zero repo files; deleting `docs/FLOW_STATUS.md` triggers clean conservative regeneration (`RDY-REQ-05`); corrupting a non-override section of `docs/FLOW_STATUS.md` preserves parseable `userOverrides` and `Waivers` while isolating/warning on the malformed block (`docs/FLOW_STATUS.md.bak` or inline recovery note).
- **`RDY-NFR-05` — Pressure-Tested Behavior & Suite Docs Sync**
  - **Description**: Add Skill-TDD `RED -> GREEN` pressure scenarios in `docs/skill-tdd-playbook.md` and sync `README.md`, `docs/PROJECT_MAP.md`, and suite guides so agents consistently read the extracted `references/readiness-ledger.md` and honor all blocks/waivers. *Why: extracted skill rules are easily skipped under deadline pressure without RED -> GREEN tests.*
  - **Acceptance Criteria**: At least 5 Skill-TDD scenarios pass `RED -> GREEN` in `docs/skill-tdd-playbook.md` before `PushToGlobal` (blocking `ready-*` on stale/missing `SEC`, refusing `Fresh` on `Report Only` with open Criticals or partial Mode 2 scope, auto-reopening `permanent-na` when auth is added, honoring milestone snooze, and reading extracted `readiness-ledger.md` cleanly); `validate-suite.ps1` passes and `README.md` + `docs/PROJECT_MAP.md` explicitly document `docs/FLOW_STATUS.md`'s ledger purpose, on-demand commands, and 9-plugin surface.

---

## 5. Domain Knowledge, External Data Sources & References
- **Related Suite Specs & Playbooks**:
  - `docs/specs/flow-reliability-loop-requirements.md` & `plugins/flow-qa/skills/flow-qa/references/release-check.md` (`REL-REQ-09`: consolidated prioritized `docs/BACKLOG.md`; `REL-REQ-11`: single canonical definition—cite rather than duplicate; `REL-REQ-24`: implemented `/flow-qa` Mode 4 clean-tree, 6-item checklist, `ready-*`/`live-*` tag flow; `REL-NFR-02/03/07`: plain-language UX, prompt-budget discipline, and non-destructive rollback constraints).
  - `docs/specs/flow-security-audit-requirements.md` (Modes 1–3, manifest detection, `docs/security-history.md`).
  - `docs/specs/flow-qa-requirements.md` (Modes 1–4, production hard block).
  - `docs/specs/flow-refactor-audit-requirements.md` (Modes 1–3, `docs/audit-history.md`).
  - `docs/specs/flow-spec-check-requirements.md` (Mode 2 drift check, `SPEC-REQ-08` immutable IDs).
  - `docs/specs/flow-project-map-requirements.md` & `plugins/flow-project-map/skills/flow-project-map/references/backlog-template.md` (Mode 3 Health Check, UI/spec detection, `①`–`⑥` backlog buckets).
  - `docs/skill-tdd-playbook.md` (Skill-TDD `RED -> GREEN -> REFACTOR` pressure test format).
- **Reusable Canonical Definitions**:
  - `plugins/flow-spec-check/rules/reliability-loop.md` § Risk zones (paths + diff keywords extended by dependency manifests for `SEC` staleness).

---

## 6. Decision Rationale Log *(Chosen Option vs. Rejected Alternatives)*

| Decision Area | Chosen Approach | Why Chosen Over Rejected Alternatives |
| :--- | :--- | :--- |
| Spec Home | Standalone spec (`docs/specs/flow-readiness-tracking-requirements.md`, `RDY-*`) | Chosen over appending inside `flow-reliability-loop-requirements.md` because readiness gating spans 6 skills independently while keeping cross-spec links (`REL-REQ-09`, `REL-REQ-24`) clean and uncluttered. |
| Canonical Protocol Location | Extracted on-demand reference (`plugins/flow-project-map/skills/flow-project-map/references/readiness-ledger.md`) + 1–2 line pointer in `reliability-loop.md` | Chosen over putting the full schema inside `reliability-loop.md` because `reliability-loop.md` loads on unrelated save-guard/debug flows and sits at `176 / 180` description chars with only `5,893` bytes remaining in `SKILL.md + rules/*.md` (`134,066`-byte cap), whereas `references/*.md` is excluded from `$skillRulesBytes`. |
| Tracking Mechanism | Persisted fact ledger (`docs/FLOW_STATUS.md`) + read-only dynamic staleness evaluation | Chosen over **stateless reconstruction** from `security-history.md`/`audit-history.md`/tags because `/flow-spec-check` and normal `/flow-qa` leave no uniform commit log and stateless inference cannot hold `userOverrides`, partial scope, or expiring 1-release waivers; dynamic evaluation avoids dirty-tree false updates during inspection. |
| Pre-Release Gate Tiering | `SEC` + `QA` + `MAP` **Hard Release Blockers**; `REF` + `SPEC` **Milestone Tracked** (hard-blocking ONLY if `Failed`) | Chosen over making all 5 gates unconditional `ready-*` blockers because `SPEC` invalidation on minor code edits would deadlock routine bugfix releases; keeping `Failed` blockers fatal still guarantees known `P0`/`P1` defects or broken REQs cannot ship silently. |
| Staleness Model | Committed + dirty/untracked diff + rebase fail-closed + full-scope Mode 2 coverage | Chosen over naive `lastPassedCommit..HEAD` or non-Git `mtime` engines because dirty trees, squashes/rebases, and narrow Mode 2 sweeps caused false greens (`SC-04`, `SC-06`), while `release-check.md` already requires Git for tagging. |
| Pass Criteria | `0` unresolved `Critical`/`High`/`P0`/`P1`/`Fail` blockers (and `0` Missing/Broken REQs for `SPEC`) | Chosen over counting `Medium`/`Low` warnings as fatal or letting `Report Only` runs turn green so critical security/QA holes always block without blocking minor deferred polish. |
| Mid-Build Nudges | Combined 2-trigger clickable Milestone Prompt Cards (`Pit-Stop` + Slice 1 complete) + Snooze | Chosen over always-passive 1-line reminders (which users missed under chat scrolling, per user design choice) and per-slice cards (which cause fatigue); merging dual triggers keeps max overhead to 1 card at true milestones. |
| Waivers & Expiry | `permanent-na` (auto-reopens on new capability) + `one-release-risk` (restores `Failed`/`NeverRun`/`Stale`) | Chosen over permanent silent skips or infinite deferrals so static/CLI repos stay ergonomic without letting temporary waivers hide unfixed blockers across releases. |
| Command Surface | Stay at 9 plugins (Mode 3, Mode 4, `BACKLOG.md` top Readiness Summary, natural prompts) | Chosen over adding a 10th `/flow-status` plugin to avoid consuming `SKILL.md + rules/*.md` byte headroom and routing tokens. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None.

### Unconfirmed Assumptions
- Default ledger filename is `docs/FLOW_STATUS.md` (on-demand Smart Doc Index entry, fixed 4-section Markdown format).
- Reference playbook filename defaults to `plugins/flow-project-map/skills/flow-project-map/references/readiness-ledger.md` (may be placed under `plugins/flow-spec-check/skills/flow-spec-check/references/` during `/flow-plan` if preferred; either is excluded from `validate-suite.ps1`'s `$skillRulesBytes` cap).
- Slice 1 (`RDY-REQ-01`–`05`) can ship standalone; Slice 2 (`RDY-REQ-06`–`08`) hooks directly into the live `plugins/flow-qa/skills/flow-qa/references/release-check.md` (`REL-REQ-24`) workflow.

### Pending Research
- None.

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-17 | `v1.0` | Initial specification created via `/flow-discuss-design`: 8 functional requirements (`RDY-REQ-01`–`08`) and 5 non-functional requirements (`RDY-NFR-01`–`05`) across 2 vertical slices covering `docs/FLOW_STATUS.md`, auto-detected project profiles, smart risk-scoped staleness, verified pass criteria, brownfield seeding, hard Mode 4 Release Check gating, two-tier waivers, and 2-trigger Milestone Prompt Cards. |
| 2026-12-17 | `v1.1` | Applied all Goldfish Mode 1 Must-Fix (`SC-01`–`SC-12`) and Worth-Considering (`SC-13`–`SC-18`) revisions preserving all immutable IDs (`RDY-REQ-01`–`08`, `RDY-NFR-01`–`05`): extracted canonical protocol to on-demand `references/readiness-ledger.md` (`134,066`-byte & `180`-char headroom), separated persisted facts from read-only live staleness (`Segmentation + Dynamics`), resolved clean-tree commit/staging order & allowlists with live `release-check.md`, covered dirty/untracked/rebased Git states and full-scope Mode 2 checks, tracked `hasFullSecurityPass` separately, fixed `Failed -> Waived -> Failed` expiry, narrowed `SPEC`/`REF` release gating (`Failed` blocks; `REF`/`SPEC` `NeverRun`/`Stale` warn) + `SPEC` staleness scope, dropped speculative `mtime` engine in favor of Git requirement, defined fixed `FLOW_STATUS.md` schema & `BACKLOG.md` top Readiness Summary, added malformed-file recovery + merged dual-trigger Milestone Card + waiver validation, and expanded `§6` with rejected alternatives. |
