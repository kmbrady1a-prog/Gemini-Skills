# On-Demand Project Readiness & Skill Ledger (`flow-project-map` / `/flow-*` Suite)

> **Canonical Protocol (`RDY-REQ-01`–`08`, `RDY-NFR-01`–`04`)**: Load strictly on demand when stamping a qualifying `/flow-*` sweep, refreshing `/flow-project-map` Mode 3 (or answering *"what's left before release?"*), closing out a `/flow-plan` milestone, or running `/flow-qa` Mode 4 Release Check. Reuse `plugins/flow-spec-check/rules/reliability-loop.md` § Risk zones, § Checkpoint recipe, § Save guard, and § Release tags rather than inventing parallel rules.

---

## 1. Tracked Gates, Plain Labels & Fixed `docs/FLOW_STATUS.md` Schema (`RDY-REQ-01`, `RDY-NFR-01`)

### Tracked Gates (`5` Fixed Gates — Situational Skills Excluded)
| Gate ID | Skill | Tier | Profile Applicability | Qualifying Modes & First Go-Live Floor |
| :--- | :--- | :--- | :--- | :--- |
| `SEC` | `/flow-security-audit` | **`ReleaseBlocker`** | `hasRiskSurface = true` | **Mode 2** or **Mode 3** (NEVER Mode 1). **First go-live**: **Mode 3** required (`hasFullSecurityPass = true`). |
| `QA` | `/flow-qa` | **`ReleaseBlocker`** | `hasUI = true` | **Mode 1** or **Mode 2** (NEVER Mode 3 visual-only alone). |
| `MAP` | `/flow-project-map` | **`ReleaseBlocker`** | Codebase exists (`>= 1` source/app module) | **Mode 3** (Health Check + mechanical map check + save guard verified; NEVER Mode 1/2 alone). |
| `REF` | `/flow-refactor-audit` | **`MilestoneTracked`** *(blocks `ready-*` ONLY if **`Failed`**)* | Codebase exists (`>= 1` source/app module) | **Mode 2** (Pit-Stop) or **Mode 3** (Deep Overhaul) (NEVER Mode 1 targeted-only alone). |
| `SPEC` | `/flow-spec-check` | **`MilestoneTracked`** *(blocks `ready-*` ONLY if **`Failed`**)* | `hasSpecs = true` (`docs/specs/*-requirements.md`) | **Mode 2** (Spec-vs-Code Drift & Floor Check) (NEVER Mode 1 or Mode 3 alone). |

- **Recommended / Excluded**: `/flow-qa` Mode 3 (runs in `plugins/flow-qa/skills/flow-qa/references/release-check.md` on first go-live per `REL-REQ-24`), `/flow-spec-check` Mode 1, and `/flow-security-audit` Mode 1 are non-blocking recommendations. Situational skills (`/flow-discuss-design`, `/flow-plan`, `/flow-debug`, `/flow-research-resolve`) are excluded from `docs/FLOW_STATUS.md` gate rows.

### Plain-Language Status Glossary & Precedence
Compute live status **in memory** in strict precedence order (`NotApplicable` > `Waived` > `Failed` > `NeverRun` > `Stale` > `Fresh`):
- **`Not applicable`** (`NotApplicable`): Capability absent in `ProjectProfile` or active `permanent-na` override.
- **`Accepted risk (this release)`** (`Waived`): Active `one-release-risk` waiver with non-empty reason (expires on `"it's live"` or newer Mode 4 check).
- **`Blocked (open findings)`** (`Failed`): Last run recorded `openBlockers > 0` (**always overrides `Stale`**).
- **`Never run`** (`NeverRun`): Applicable gate has no recorded qualifying run (`lastPassedCommit == null` and `lastPassedTimestamp == null`).
- **`Needs re-check`** (`Stale`): Passed previously (`openBlockers == 0`), but scoped committed/dirty/untracked changes, missing/rebased commit hash, partial Mode 2/QA coverage, or `slicesSincePass >= 4` (`REF`) occurred since.
- **`Ready`** (`Fresh`): Qualifying pass (`openBlockers == 0`) with clean/complete audited scope.

### Fixed 4-Section `docs/FLOW_STATUS.md` Schema
Persist **recorded facts and user decisions only** (never write computed `Fresh`/`Stale`/`Failed` UI badges into `docs/FLOW_STATUS.md` during read-only inspection):

```markdown
# Flow Readiness Ledger (`docs/FLOW_STATUS.md`)

> On-demand project skill pass ledger. Persists recorded sweep facts, profile overrides, active waivers, and milestone snooze state; live staleness is evaluated dynamically on read without modifying this file.

## Project Profile
- **hasUI**: `true | false`
- **hasRiskSurface**: `true | false`
- **hasSpecs**: `true | false`
- **hasGit**: `true | false`
- **lastDetected**: `YYYY-MM-DDTHH:MM:SSZ`

### User Overrides
| Field | Value | Reason |
| :--- | :--- | :--- |
| `<hasUI \| hasRiskSurface \| hasSpecs>` | `<true \| false>` | `<Non-empty rationale <= 200 chars>` |

## Gate Passes (Recorded Facts)
| Gate | Tier | Has Full Security Pass | Last Full Mode | Last Pass Mode | Timestamp (ISO-8601) | Pass Commit | Open Blockers | Slices Since Pass | Audited Scope | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SEC` | `ReleaseBlocker` | `false` | `—` | `—` | `—` | `—` | `0` | `0` | `—` | `Never run` |
| `QA` | `ReleaseBlocker` | `N/A` | `—` | `—` | `—` | `—` | `0` | `0` | `—` | `Never run` |
| `MAP` | `ReleaseBlocker` | `N/A` | `—` | `—` | `—` | `—` | `0` | `0` | `—` | `Never run` |
| `REF` | `MilestoneTracked` | `N/A` | `—` | `—` | `—` | `—` | `0` | `0` | `—` | `Never run` |
| `SPEC` | `MilestoneTracked` | `N/A` | `—` | `—` | `—` | `—` | `0` | `0` | `—` | `Never run` |

## Waivers & Milestone Snooze
| Gate / Trigger | Kind | Reason | Release Tag | Snoozed At Slice | Snoozed Until |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `<SEC \| QA \| MAP \| pit-stop \| mvp-complete>` | `<permanent-na \| one-release-risk \| snooze>` | `<Non-empty reason <= 200 chars>` | `<ready-... \| —>` | `<int \| —>` | `<next-milestone \| next-slice \| release-check \| —>` |

## History / Notes
- `YYYY-MM-DD`: <Optional concise note or malformed-recovery notice; parser ignores unknown note lines.>
```

- **Length Caps**: `Summary` (`resultSummary`) <= `160` chars; `Reason` (`waiverReason`) <= `200` chars.
- **Smart Doc Index Registration (`RDY-REQ-01`)**: Whenever `docs/FLOW_STATUS.md` is created for the first time and `docs/PROJECT_MAP.md` exists, add `docs/FLOW_STATUS.md` to `docs/PROJECT_MAP.md` §3 (`"Read ONLY When: checking release readiness, running Health Check, or stamping a completed sweep"`). Never register it as always-on.

---

## 2. Auto-Detected, Editable `ProjectProfile` & Capability Re-Activation (`RDY-REQ-02`)

Re-check `ProjectProfile` at `/flow-project-map` Mode 3, `/flow-plan` milestone close-out, and `/flow-qa` Mode 4 using existing suite detection:
1. **`hasUI`**: Reuse `/flow-project-map` UI detection (frontend/mobile frameworks in `package.json`, `pubspec.yaml`, `android/`, `ios/`, `SCR-xxx` routes/screens, or HTML entrypoints like `index.html`). **Pure CLI tools or backend APIs** (`package.json` with CLI/server deps only and no UI/HTML/screen modules) set `hasUI = false` (`QA = NotApplicable`), while **static HTML/CSS sites** set `hasUI = true`.
2. **`hasRiskSurface`**: Reuse `/flow-security-audit` manifest & risk detection (`firebase.json`, `firestore.rules`, `storage.rules`, auth/login/sessions, DB/Supabase/Prisma/SQL/DataConnect, backend APIs/functions, payments/Stripe, user data, or secrets/deploy config). Static HTML/CSS sites with none of these set `hasRiskSurface = false` (`SEC = NotApplicable`).
3. **`hasSpecs`**: `true` when any `docs/specs/*-requirements.md` exists, else `false`.
4. **`hasGit`**: `true` when `.git` / Git worktree exists, else `false`.
5. **User Overrides & Capability Re-Activation Rules**:
   - **Preserve Unchanged Overrides**: If `## Project Profile` -> `### User Overrides` (e.g., `hasSpecs = false` *"No spec docs intended"*) or a `permanent-na` row exists and its underlying capability did **not** newly appear in the repo, keep the override and rationale intact.
   - **Capability Added -> Auto-Reopen (`permanent-na` Overridden)**: If risk-zone capability (`firebase.json`, `firestore.rules`, auth, payments, DB), UI capability, or living specs newly appear in the repo while that flag was `false` or gated with `permanent-na`, flip the capability flag to `true`, promote the gate from `NotApplicable` -> `NeverRun` (superseding the old override tied to the prior static/CLI/no-spec state), and note the auto-reactivation in `## History / Notes`. If a major new risk capability (e.g., auth or payments) is added **after** an earlier `live-*` tag, reset `hasFullSecurityPass = false` so **Mode 3** is required again before the next `ready-*` tag.
   - **Capability Removed**: If a previously auto-detected capability disappears cleanly (with no override holding it `true`), flip its flag to `false` and gate to `NotApplicable`.

---

## 3. Read-Only Live Staleness Evaluation (`RDY-REQ-03`, `RDY-NFR-04`)

During inspection (*"what's left before release?"*, Mode 3 preview, `BACKLOG.md` generation, Mode 4 pre-check), evaluate staleness **strictly in memory without modifying `docs/FLOW_STATUS.md` or source code** (`git status --porcelain` stays unchanged):
1. **No-Git Fallback (`hasGit = false`)**: Never build a custom `mtime` diff engine. Display recorded ISO-8601 `Timestamp (ISO-8601)` + `Slices Since Pass`, surface the suite's existing declinable Git-init offer, and state plainly: **`"Git required for diff freshness & release tagging"`**.
2. **Missing / Rebased Commit Fail-Closed**: Verify `git cat-file -e <Pass Commit>^{commit}`. If missing (rebase/amend/squash) and `openBlockers == 0`, treat as **`Needs re-check` (`Stale`)** naming `"missing/rebased pass commit <hash>"`.
3. **Committed + Dirty + Untracked Diff Set**: Collect all changed paths across:
   - `git diff --name-only <Pass Commit>..HEAD` (committed since pass)
   - `git diff --name-only HEAD` (unstaged + staged working-tree dirtiness)
   - `git ls-files --others --exclude-standard` (untracked files)
   - **Never evaluate `Ready` (`Fresh`) while dirty or untracked files exist inside the gate's audited scope.**
4. **Per-Gate Staleness Rules & Exemptions**:
   - **`SEC`**: Inspect the diff set against `plugins/flow-spec-check/rules/reliability-loop.md` § Risk zones (paths & diff keywords), `firestore.rules` / `storage.rules` / auth / deploy configs, and **dependency manifest/lockfile changes** (`package.json` `dependencies`/`devDependencies`/`peerDependencies`, `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `pubspec.yaml`/`pubspec.lock`, `requirements*.txt`, `pyproject.toml`, `go.mod`, `Cargo.toml`). **Exempt** pure CSS/styling, copy/docs, and non-dependency `package.json` edits (`scripts`, `description`, formatting)—those leave `SEC` `Ready` (`Fresh`).
   - **`QA`**: Inspect changed paths for mapped `SCR-xxx` files, screen/page/component/router/UI-state files, or UI HTML/template entrypoints.
   - **`MAP`**: Stale if structural source/spec/plugin files were added/moved/deleted without syncing `docs/PROJECT_MAP.md`, mechanical map check fails, or local save guard (`scripts/save-guard.sh` + `# >>> flow save-guard >>>`) is missing/failing.
   - **`REF`**: Evaluates **`Needs re-check` (`Stale`)** ONLY when codebase has `>= 1` source/app module AND `slicesSincePass >= 4` (stays `0` on pure spec-only Day-0 repos).
   - **`SPEC`**: Evaluates **`Needs re-check` (`Stale`)** ONLY if any `docs/specs/*-requirements.md` was modified OR a new spec slice was checked `[x]` since `Pass Commit` (**exempts** routine application bugfix/code edits so bugfix releases are never deadlocked).
5. **Full-Scope Mode 2 / QA Coverage**: When `SEC` (Mode 2) or `QA` (Mode 1/2) completes cleanly on a **subset** of changed scoped files (e.g., audited `src/auth.ts` while `src/payments.ts` and `firestore.rules` also changed since `Pass Commit`), record `Audited Scope` accurately (`src/auth.ts`), **keep `SEC`/`QA` live status as `Needs re-check` (`Stale`) listing the remaining uncovered changed paths**, and only treat the gate as `Ready` (`Fresh`) once all changed scoped paths have been audited cleanly.

---

## 4. Verified Pass Criteria & Atomic Stamping (`RDY-REQ-01`, `RDY-REQ-04`)

When a participating skill finishes in a **qualifying mode**:
1. **Compute `openBlockers` Strictly**:
   - **`SEC` (M2/M3)**: Exact count of unresolved `Critical` + `High` findings (including `Report Only` runs—never stamp `0` if any Critical/High remains open). Any remaining `Medium`/`Low` findings must be fixed or explicitly deferred with rationale + review date in `docs/security-history.md` (never silently dropped).
   - **`QA` (M1/M2)**: Exact count of `Fail` + `Human-Failed` journeys. Mode 3 visual-only alone NEVER stamps `QA`.
   - **`REF` (M2/M3)**: Exact count of unresolved `P0` + `P1` defects (including `Report Only`). Remaining `P2`/`P3` items must be fixed or explicitly deferred in `docs/audit-history.md`.
   - **`SPEC` (M2)**: Exact count of **Missing/Broken active `REQ-*`** + **Execution Floor Guard violations** (from `spec_drift_report.md`). If `0` Missing/Broken REQs and `0` Floor violations, `openBlockers = 0` (`Ready`).
   - **`MAP` (M3)**: `0` unresolved map-freshness failures, ghost paths, or missing/broken save-guard checks -> `openBlockers = 0`; else `openBlockers > 0` (`Blocked`).
2. **Enforce Clean Audited Scope**: If `openBlockers == 0`, verify `git status --porcelain` has **no uncommitted/untracked files inside the gate's audited scope**. If dirty edits remain in audited files, stamp timestamp/scope honestly but **do not treat `Fresh` as achieved** until committed clean (or exclude dirty state clearly as `Stale (dirty working tree)`).
3. **Update `docs/FLOW_STATUS.md` Fields Atomically**:
   - **Clean Qualifying Pass (`openBlockers == 0`)**: Set `Last Pass Mode`, ISO-8601 `Timestamp`, current clean `HEAD` commit hash, `Open Blockers = 0`, **`Slices Since Pass = 0`**, `Audited Scope`, and `Summary` (`<= 160` chars). For `SEC`: set `Has Full Security Pass = true` + `Last Full Mode = M3` when Mode 3 passes, and **preserve `Has Full Security Pass = true` across subsequent Mode 2 passes** (updating `Last Pass Mode = M2` without overwriting `Has Full Security Pass` or `Last Full Mode`). For `REF`: clear any active `pit-stop` row from `## Waivers & Milestone Snooze`.
   - **Blocked Run (`openBlockers > 0`, incl. `Report Only`)**: Set `Open Blockers = <exact count>`, `Last Pass Mode`/`Timestamp`/`Summary`, and **leave `Slices Since Pass` unchanged** (`Failed` takes precedence over `Stale`).
4. **`/flow-plan` Close-Out Increment (`RDY-REQ-01`)**: Once `>= 1` source/app module exists and Option 1 completes a slice (`[x]`):
   - Increment `Slices Since Pass` by `+1` on applicable gates (`REF`, plus any previously passed gate tracking slice counts) **idempotently** (record/check the slice ID or commit note in `## History / Notes` so close-out retries on guard failure never double-increment for the same slice).
   - **Stage `docs/FLOW_STATUS.md` inside the `/flow-plan` working-checkpoint commit** so `git status --porcelain` remains empty afterwards.

---

## 5. Conservative Brownfield Seeding & `BACKLOG.md` Top Summary (`RDY-REQ-05`)

- **Conservative Seeding (When `docs/FLOW_STATUS.md` Is Missing)**:
  1. Detect `ProjectProfile` (§2).
  2. Inspect `docs/security-history.md` and `docs/audit-history.md` for restore tags (`pre-security-*`, `pre-refactor-*`) or nearest Git commit on/before recorded audit dates:
     - Default `SEC` / `REF` to **`Needs re-check` (`Stale`)** if only a date exists (no verified commit/tag) OR if scoped files changed since that commit/tag.
     - Set `openBlockers > 0` (`Blocked`) if unresolved Critical/High/`P0`/`P1` deferrals remain open in those logs.
     - Mark commit-verified untouched (`Fresh`) **ONLY** when exact restore tag/commit resolves cleanly in Git, `0` open severe findings exist, and zero scoped committed/dirty/untracked changes occurred since.
     - Set unrecorded `QA`, `SPEC`, and `MAP` to **`Never run`** (`Last Pass Mode = —`, `Pass Commit = —`).
  3. Update `MAP` only after `/flow-project-map` Mode 3 itself passes clean (`0` map/save-guard failures), then register `docs/FLOW_STATUS.md` on-demand in `docs/PROJECT_MAP.md`.
- **`docs/BACKLOG.md` Integration**: When regenerating `docs/BACKLOG.md`, insert `## Readiness Summary` immediately above `## ① Urgent & Overdue` whenever any applicable `ReleaseBlocker` is unready (`NeverRun`/`Stale`/`Failed`) or any `MilestoneTracked` gate is `Failed`/overdue, route `SEC` `Failed`/stale items into `①`, and keep `## ② Unfinished Slice` strictly for `[ ]` spec slices.

---

## 6. Two-Tier Auditable Waivers & Expiration (`RDY-REQ-07`)

1. **`permanent-na`** *(Profile / Applicability Override)*: Requires a non-empty 1-line `Reason` (`<= 200` chars). Recorded in `## Waivers & Milestone Snooze` (and/or `### User Overrides`). Persists across releases **unless** a new matching capability appears in the repo (§2 auto-reopens `SEC` / `QA` / `SPEC` to `NeverRun`).
2. **`one-release-risk`** *(Single-Release Exception at Mode 4)*:
   - **Strict Non-Empty Validation**: Prompt the user explicitly for a 1-line reason (`<= 200` chars). **Reject blank, whitespace-only, or cancelled input—if empty or cancelled, keep `ready-*` strictly blocked.**
   - **Clean-Tree Commit Order**: Write `one-release-risk`, `Reason`, and target `ready-YYYY-MM-DD[-HHMM]` into `docs/FLOW_STATUS.md`, summarize active gates + waivers in `docs/CHANGELOG.md` (creating minimal `docs/CHANGELOG.md` if absent), and **commit `docs/FLOW_STATUS.md` + `docs/CHANGELOG.md` cleanly BEFORE `plugins/flow-qa/skills/flow-qa/references/release-check.md` §1 verifies empty `git status --porcelain` and places `ready-*`**.
   - **Deterministic Expiration**: On `"it's live"` (`plugins/flow-qa/skills/flow-qa/references/release-check.md` §4) **or** when a newer Mode 4 Release Check starts on a later release, expire active `one-release-risk` rows in `docs/FLOW_STATUS.md` by clearing the waiver and restoring exact underlying gate state:
     - **`Blocked` (`Failed`)** if `openBlockers > 0` *(never mask open blockers as `Stale`)*;
     - **`Never run` (`NeverRun`)** if `Pass Commit` is `—` / `null`;
     - **`Needs re-check` (`Stale`)** if `openBlockers == 0` and previously passed.

---

## 7. Interactive Milestone Prompt Cards & Snooze (`RDY-REQ-08`, `RDY-NFR-03`)

Evaluate **strictly after `/flow-plan` Step 4 Option 1 checkpoint succeeds** (and ONLY once `>= 1` source/app module exists; pure spec/doc-only Day-0 repos skip):
1. **Exactly 2 Milestone Triggers** *(ordinary mid-slice cycles fire **0** Milestone Cards, keeping cycle at `<= 2` cards)*:
   - **Trigger A (`pit-stop`)**: `REF.slicesSincePass >= 4` (not currently suppressed by active `pit-stop` snooze whose `Snoozed At Slice + 4 > REF.slicesSincePass`).
   - **Trigger B (`mvp-complete`)**: Close-out just checked `[x]` on the **final remaining `[ ]` item** in **any** active spec's `Now (Slice 1...` section while `>= 1` applicable `ReleaseBlocker` (`SEC`/`QA`/`MAP`) or `Failed` gate is unready (`NeverRun`/`Stale`/`Failed`), and not currently suppressed (`snoozedUntil == release-check` or `next-slice` still matching current slice).
2. **Merge Dual Triggers into `1` Card**: If **both** Trigger A and Trigger B fire on the same close-out, emit **exactly 1 combined Milestone Prompt Card** naming the Pit-Stop count and every missing/stale/failed gate.
3. **Clickable Options** (`ask_question` with `<= 3`–`4` plain options):
   - When Trigger A only: `(1) Run /flow-refactor-audit Mode 2 (Pit-Stop)` (outputs ready-to-run next-step command), `(2) Snooze until next milestone (+4 slices)`, `(3) Remind at Release Check`.
   - When Trigger B or Dual Trigger: `(1) Start highest-priority sweep (<SEC -> QA -> MAP -> REF -> SPEC>)` (outputs copy-paste command), `(2) Snooze until Release Check`, `(3) Keep building` *(records `snoozedUntil: next-slice` to suppress repeat cards until the next slice milestone or Release Check)*.
4. **Auto-Clear on Pass**: Completing `/flow-refactor-audit` Mode 2/3 with `openBlockers == 0` clears active `pit-stop` snoozes automatically. Any `next-slice` snooze clears when the next `[x]` slice completes or Mode 4 runs.

---

## 8. Safe Malformed-Ledger Recovery (`RDY-NFR-04`)

If `docs/FLOW_STATUS.md` is missing or contains corrupted/unparseable tables/sections:
1. **Missing File**: Trigger conservative brownfield seeding (§5) cleanly (on disk during Mode 3/Mode 4/pass stamping, or in memory during read-only inspection so Git stays clean).
2. **Corrupted File**: Parse section-by-section defensively. **Always preserve valid, parseable `### User Overrides` and `Waivers` rows** (`permanent-na`, `one-release-risk`). Quarantine unparseable blocks by saving a backup copy `docs/FLOW_STATUS.md.bak` (when mutating during Mode 3 / pass stamping / Mode 4) or appending an inline recovery warning under `## History / Notes` (without touching app source), and treat any unparseable gate row conservatively (`Never run` / `Needs re-check`, never `Ready`).
