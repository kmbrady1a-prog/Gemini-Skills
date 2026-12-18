# Technical Deep Dive (Part 5): `/flow-plan` — Thin-Slice Planning, Before Snapshots & Tests-Red Loop

> **Audience & Scope**: Written for experienced vibe coders, senior software engineers, and technical evaluators inspecting `kmbrady1a-prog/workFlow-Skills` (`WorkFlow-Skills`). This paper dissects `/flow-plan` (`plugins/flow-plan/`): its zero-rule prefix hygiene, 4-step iterative cycle engine, off-index Git `BeforeSnapshot` and `tests-red` isolation, tiered in-cycle live-tweak loop, verification-backed spec convergence, and the exact boundary where mechanical checks end and human/zero-history gates take over.

---

## Executive Summary: Controlled Iteration Without Waterfall Ceremony

AI coding assistants fail on multi-slice feature development from two opposite extremes. Pure "vibe coding" jumps directly from a prompt into multi-file edits—solving the wrong problem, breaking existing data constraints, mutating tests to match buggy output, and leaving messy `git checkout` recovery paths. Conversely, heavy Spec-Driven Development engines (`spec-kit` `.specify/` pipelines with per-change `data-model.md`, `contracts/`, `quickstart.md`, and `tasks.md` files) recreate Waterfall review fatigue for iterative *"build a slice -> inspect -> tweak -> ship"* loops.

`/flow-plan` steers between both failure modes as a **zero-rule execution engine**:
- **Zero Always-On Prefix Overhead**: `plugins/flow-plan/` ships no `rules/` directory (`0` bytes added to every chat turn's prompt cache), composing the suite's existing 4 `AGENTS.md` files (`flow-project-map`, `flow-research-resolve`, `flow-spec-check`, `flow-refactor-audit`) and 3 on-demand `model_decision` rules (`day-0-greenfield.md`, `reliability-loop.md`, `test-quality.md`). Built-in `/plan` stays reserved for ad-hoc non-feature housekeeping (dependency bumps, CI YAML tweaks, folder cleanup).
- **Strict Read-Only Before Explicit `Approve` (`PLAN-NFR-02`)**: Steps 1–2 cannot create, modify, or delete workspace source, config, tests, or `docs/specs/` files—only `<appDataDir>/brain/<conversation-id>/implementation_plan.md` may be written before explicit `Approve` arrives in a subsequent turn.
- **Off-Index Full-Worktree Snapshots & Red Baselines**: On first `Approve`, Step 3 captures `refs/flow/before/flow-plan-<YYYYMMDD-HHMM>` via a temporary `GIT_INDEX_FILE` (preserving `HEAD`, hooks, and concurrent human edits) and captures `refs/flow/tests-red/<id>` before implementation code runs so close-out exposes post-code test tampering.
- **Honest 3-Option Close-Out & Tiered Warm Tweaks**: Step 4 checks `[x]` on living specs only after observed CLI output (plus user visual attestation for non-automatable UI), working checkpoint commits succeed under `scripts/save-guard.sh`, and risk-zone diffs clear zero-history Mode 3 review.

---

## 1. Zero-Rule Plugin Hygiene & Setup Prerequisites

`plugins/flow-plan/` isolates workflow orchestration into two progressive-disclosure Markdown files paired with a standard Antigravity manifest, governed by three **Non-Negotiable Hard Guardrails** (`SKILL.md` Guardrails 1–3):
1. **Strict Read-Only Before Explicit `Approve` (`PLAN-NFR-02`)**: Zero workspace source, config, test, or `docs/specs/` mutations—and zero mutating commands—before explicit `Approve` arrives in a subsequent turn (only `<appDataDir>/brain/<conversation-id>/implementation_plan.md` may be written).
2. **Hard Floors (Zero Shortcut Exemptions)**: Execution Floor Guard (`plugins/flow-spec-check/rules/AGENTS.md`) and Law 4 Security (`plugins/flow-refactor-audit/rules/AGENTS.md`) may **never** be bent via an *Intentional Prototype Shortcut*.
3. **Firestore Rules Delegation**: Pre-flights `firestore-rules-author` availability in Step 2 whenever `firestore.rules` is in scope, and strictly delegates all `firestore.rules` edits in Step 3 (never editing directly).

| File in `plugins/flow-plan/` | Role & Size Constraint | Why Split Here |
| :--- | :--- | :--- |
| `plugin.json` | Manifest (`v0.1.0`, `displayName: "Flow Plan"`, `logo: "assets/logo.svg"`, `3` `suggestedPrompts`) | Uses strictly supported manifest keys; advertises Slice #0, next-slice, and feature-update entry points |
| `skills/flow-plan/SKILL.md` | `81`-line core 4-step engine + 3 Non-Negotiable Hard Guardrails | Trigger-only YAML description; loaded on `/flow-plan` invocation (`PLAN-NFR-03` `<= ~150–200`-line cap) |
| `skills/flow-plan/references/plan-template.md` | `135`-line reference holding §1 Slice #0 pointer + `4` stack reminders, §2 `implementation_plan.md` template, §3 Close-Out, `Quick Outline`, & heading-based spec-sync snippets | Keeps `SKILL.md` lean while supplying exact schemas only during active planning/close-out |
| `rules/` *(omitted)* | **0 always-on rules** (`PLAN-NFR-01`) | Adds `0` bytes to per-turn system prefixes; delegates universal invariants to the suite's 4 `AGENTS.md` files |

### Setup Prerequisites & Graceful Fallbacks
- **Installed Suite Set (`REL-REQ-11`)**: Deploy via `powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PushToGlobal` so `/flow-plan` can resolve `day-0-greenfield.md`, `reliability-loop.md`, `test-quality.md`, and `readiness-ledger.md`. Zero external CLIs or MCP servers are required (`PLAN-NFR-04`).
- **Active Workspace & Git**: Step 1.0 requires an open workspace in `<user_information>`. Git is strongly recommended for `BeforeSnapshot`, `refs/flow/tests-red/*`, `scripts/save-guard.sh`, and `Revert`; without Git, `/flow-plan` degrades cleanly—disclosing limited agent-only undo in `2–3` plain lines, offering declinable Git setup, and relabeling Option 1 to `Update living spec & check off verified slice`.
- **Optional Map & Specs**: `docs/PROJECT_MAP.md` and `docs/specs/*-requirements.md` accelerate orientation and traceability, but zero-spec and unmapped repos run immediately (`Quick Outline` capture is offered at Step 4).
- **Firestore Security Subagent**: Whenever `firestore.rules` is in scope, `firestore-rules-author` must be available in Step 2 pre-flight; if unavailable, Step 3 halts dependent rules edits and outputs manual handoff steps.
- **No-Git & Existing-Repo Save Guard Offer**: When `docs/PROJECT_MAP.md` exists on an existing repo without `scripts/save-guard.sh`, Step 2 offers local save-guard installation (`# >>> flow save-guard >>>` / `# <<< flow save-guard <<<`) as a declinable plan line rather than silently overwriting active Git hooks.

---

## 2. The 4-Step Iterative Cycle Engine

### Step 1: 1-Hop Orientation, Bucket ① Priority & Conditional Slice #0 (`PLAN-REQ-02`)

Before listing directories or opening broad `docs/specs/` trees, Step 1 enforces low-token spatial routing:
1. **Map Pre-Flight & `GEMINI.md` First**: Reads `docs/PROJECT_MAP.md` (when present) and `GEMINI.md`. If `docs/PROJECT_MAP.md` exists, `/flow-plan` runs the repo's mechanical map-freshness check (e.g., `scripts/check-map.mjs`), quotes its output, and pauses via `ask_question` if drift or ghost paths exist before drafting a plan.
2. **Bucket ① Direct Source Scan (`REL-REQ-09`)**: Reads priority sources directly instead of trusting a potentially stale backlog—`docs/security-history.md` overdue `SEC-` review dates, `docs/audit-history.md` overdue `REF-` review dates, unconfirmed `ready-*` tags, and open spec/QA/debug items.
3. **Disambiguation & Zero-Spec Start**: Matches candidate specs via `docs/PROJECT_MAP.md`'s Smart Doc Index first, prompting via `ask_question` if multiple match. On bare `/flow-plan`, proposes the next unchecked `[ ]` slice if one living spec has one; if zero specs exist, proceeds from `docs/PROJECT_MAP.md` + user prompt.
4. **Idempotent Bundled Slice #0 (`Phase 0`)**: Triggers **strictly** on brand-new repositories with zero existing production feature screens or modules (never on populated brownfield repos missing a map). Inspects the canonical checklist in `plugins/flow-refactor-audit/rules/day-0-greenfield.md` individually so retries bundle **only missing items** as **Phase 0**, and caps bundled Cycle 1 feature scope to **1 anchor screen (`SCR-001`)**.

### Step 2: `implementation_plan.md`, Pre-Code Alignment & Approval Gate (`PLAN-REQ-03`, `PLAN-REQ-09`)

Step 2 writes `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) using `plan-template.md` §2:
- **Goal & Cycle Scope Header**: Names the top bucket ① item, prints a 1-line `"never confirmed live; say *it's live* if it went out"` reminder whenever any unconfirmed `ready-*` tag exists, and emits a 1-line `One Thing at a Time` notice (`REL-REQ-08`, no extra card) warning if another slice already has verified sub-items under an unchecked `[ ]`.
- **Mini Spec-to-Plan Alignment Check**: Maps active `REQ-*`/`NFR-*` items (or prompt goals) to steps, propagates `Key Entities & Rules` constraints (type, nullability, max length, enum, state rules) into affected steps, verifies a 1-line `Boundaries Preserved` check against `Hard Boundaries & Confirmation Gates` (`PLAN-REQ-09`), adds `Assumed Acceptance Checks` for untestable REQs, and flags prompt/`*-resolution.md` conflicts or unrequested scope additions.
- **Conditional Inline Boundary Contract**: Included **only** for external/public APIs, shared-package interfaces, or stateful webhook/payment/sync contracts (inputs/auth, outputs/errors, idempotency/retry/ordering/versioning).
- **4-Point Foundation & Reuse Check + `Review Focus`**: Covers Front Doors & UI reuse, explicit state unions, concurrency/interruption safety, and evolution/security (+ optional 1-line `Intentional Prototype Shortcut`, which can **never** bend Execution Floor Guard or Law 4 Security). Followed by `Review Focus`: `1–5` domain/input edge cases mapped to tests/checks plus a 1-line `Riskiest Step & Early Signal`.
- **Ordered Thin-Slice Changes, `Tests-Red` Ordering & Sizing**: Orders `shared_core -> app/UI`, places logic/data acceptance tests **before** production code (`1–3` checks on zero-spec cycles; first item sets up a test runner if missing), flags a 1-line `Test Mix` (`test-quality.md` §4) **only** when lopsided (`0` logic or `> 3` click-through), pre-flights `firestore-rules-author`, recommends splitting above `~10–15` prod files or Phase 0 + `> 1` screen, notes the hidden `BeforeSnapshot` + declinable `scripts/save-guard.sh` install on existing repos, and halts at the neutral `["Approve", "More to discuss"]` gate (using Artifact-Only `exit_plan_mode` if read-only Plan Mode blocks `write_file`).

### Step 3: Off-Index `BeforeSnapshot`, Phase 0 Checkpoint, `Tests-Red` & Exits (`PLAN-REQ-04`)

```sh
# Off-index BeforeSnapshot (zero HEAD, live index, or hook side effects)
GIT_INDEX_FILE="$TMP_IDX" git read-tree HEAD
GIT_INDEX_FILE="$TMP_IDX" git add -A
TREE=$(GIT_INDEX_FILE="$TMP_IDX" git write-tree)
COMMIT=$(git commit-tree "$TREE" -p HEAD -m "flow before-snapshot")
git update-ref "refs/flow/before/$FLOW_ID" "$COMMIT"
```

1. **Off-Index `BeforeSnapshot` on First `Approve`**: Records `refs/flow/before/flow-plan-<YYYYMMDD-HHMM>` using the isolated temporary `GIT_INDEX_FILE` recipe above (skipping untracked files `> 50 MB` and omitting `read-tree`/`-p HEAD` on unborn repos), plus `.git/flow-backup/<id>/` copies of any git-ignored files before editing. Subsequent `Approve` clicks in the same cycle reuse the initial `BeforeSnapshot`. On `revert`, `/flow-plan` verifies `HEAD` has not moved, takes a safety snapshot, and runs path-scoped `git clean -f -- <agent-created>` plus `git checkout refs/flow/before/<id> -- <agent-touched>` (never `git restore --source -- .`), preserving concurrent human edits.
2. **Phase 0 Green Checkpoint**: If Phase 0 was bundled, `/flow-plan` must verify strict `0`-warning linting, mechanical Front-Door checks (`N/A` if unsupported), map freshness, and `1` passing smoke test **before** creating Slice 1 feature files.
3. **`Tests-Red` Baseline & `firestore-rules-author` Delegation**: Acceptance tests run and fail first; Step 3 records `refs/flow/tests-red/<id>` before implementation code is written. All `firestore.rules` edits delegate strictly to `firestore-rules-author` (on unavailability, dependent edits halt, `[ ]` remains unchecked, and manual handoff steps are output). Plan checkboxes (`[ ]` -> `[/]` with 1-line note -> `[x]`, reverting to `[/]` on regression, or `[~]` descoped) update strictly after observed CLI output.
4. **3 Explicit Non-Happy-Path Exits**:
   - *Unresolvable Red Check*: Halts edits, reports failing CLI output and modified files, skips Step 4 sync, and offers `/flow-debug`, Step 2 plan revision, or clean halt.
   - *Plan-Invalidating Discovery*: Pauses execution and loops back to Step 2 with a revised `implementation_plan.md` + Approval Gate.
   - *Mid-Build Cancellation*: Stops immediately, summarizes dirty vs. untouched paths, skips map/spec sync, and displays the path-scoped `revert` tip (*Say `revert` to preview and undo agent-touched files*).

### Step 4: Close-Out, Risk-Zone Mode 3 Review, Warm Tweaks & Milestone Card (`PLAN-REQ-05`..`08`)

1. **Map Sync Before Save Guard & Change Table**: Syncs structural changes in `docs/PROJECT_MAP.md` (plus boundary allowlists for new Front Doors, segmenting `docs/maps/<domain>.md <= 200` lines if over limit) and re-runs the mechanical map check, quoting its output. Diffs the **Change Table** against `refs/flow/before/<id>`, highlighting the riskiest file and flagging any test edited post-`tests-red` as `"⚠ Test changed after code"`. Runs `reliability-loop.md` § Cheat scan (suppressions, skipped tests, empty `catch`/`TODO` stubs, `--no-verify`/hook edits), auto-runs embedded zero-history `/flow-spec-check` Mode 3 (`inherit`+ tier, reasoning-stripped diff + contract + attacker checklist) when diff paths or keywords match Risk Zones, and evidences every `GEMINI.md` `"Done means..."` item.
2. **Checkpoint State Machine & 1-Click 3-Option Close-Out Gate**: Step 4 governs the `reliability-loop.md` state machine:
   - `BeforeSnapshot -> Building -> Red/Green -> Held -> WorkingSave -> SpecUpdated` *(plus `Reverted` and `GuardFailed`)*.
   - **Option 1**: `Update spec & save working checkpoint` *(withheld if red or non-ignored secret changed; relabeled `Accept as trade-off & save working checkpoint` if open Mode 3 findings remain, or `Capture Quick Outline & save working checkpoint` on zero-spec cycles)*. On click: syncs `docs/PROJECT_MAP.md` -> runs build -> idempotently increments `slicesSincePass` in `docs/FLOW_STATUS.md` (`>= 1` source module) -> runs `scripts/save-guard.sh` and commits **only** change-table files + `docs/FLOW_STATUS.md` citing slice + REQ IDs (pruning `> 10` snapshots) -> marks spec `[x]` **only** after commit succeeds (`GuardFailed -> Red` leaves the spec untouched).
   - **Option 2 (`Keep tweaking first`) — In-Cycle Live-Tweak Loop**: Permits **in-cycle tweaks** (`<= 2` cumulative already-touched files, no risk zone, no Shared Front Door, no data-structure change; logic changes allowed inside the approved cycle per `REL-REQ-13`) under existing `Approve`, appending a 1-line text reminder per turn until `"looks good"` / `"done"` / `"wrap up"` triggers Step 4.1–4.3 again. Any escalating tweak returns to Step 2.
   - **Option 3**: `Skip spec update for now` *(plus 1-line tip to run `/flow-spec-check` Mode 2 for full drift audits, or Mode 3 when no spec exists)*.
3. **Verification-Backed `[x]` & Immutable Heading-Based Spec Sync**: Non-automatable UI criteria require user confirmation + `(automated checks + user visual confirmation)`; partial slices sync verified files to `PROJECT_MAP.md` and leave `[ ]` unchecked. Existing `REQ-*`/`NFR-*`/`RES-*` IDs are never renumbered (removals struck through as *Deprecated / Superseded*), open Prototype Shortcuts persist under *Open Questions / Unconfirmed Assumptions / Pending Research* via heading lookup regardless of section number, and a dated row appends to *Revision History*. On zero-spec cycles, `Quick Outline` writes a full `docs/specs/<slug>-requirements.md` and registers it in `docs/PROJECT_MAP.md`.
4. **Milestone Readiness Check (`RDY-REQ-08`) & Standardized Footer**: Once `>= 1` source/app module exists (skipping pure doc Day-0 cycles), Step 4.6 evaluates `readiness-ledger.md` §7: if **Trigger A** (`REF.slicesSincePass >= 4`, unsnoozed) or **Trigger B** (final `[ ]` in `Now` checked `[x]` while `ReleaseBlocker`/`Failed` gates are unready, unsnoozed) fires, `/flow-plan` emits **1** combined Milestone Prompt Card (`Start highest-priority sweep` / `Run Pit-Stop`, `Snooze`, or `Keep building`; **0 cards** on ordinary cycles or active snooze), ending with `Next Steps` and `Session Hygiene`.

---

## 3. Enforcement Matrix: Hard Mechanical vs. Gates vs. Prompts

| Mechanism & Owner | Tier | Lifecycle Stage | How Enforced | Failure / Bypass Boundary |
| :--- | :--- | :--- | :--- | :--- |
| **Zero-Rule Prefix Hygiene** (`plugins/flow-plan/` `PLAN-NFR-01`) | Hard Mechanical | Pre-Cycle Load | `plugins/flow-plan/` ships no `rules/` folder, adding `0` bytes to per-turn system prefixes while `scripts/validate-suite.ps1` verifies manifest and skill layout. | Composed global rules (`4` `AGENTS.md` files) still load on every turn; adding local `rules/` manually re-introduces prefix bloat. |
| **Mechanical Map Pre-Flight & Sync** (`docs/PROJECT_MAP.md` / `check-map.mjs`) | Hard Mechanical | Step 1.1, Phase 0, Step 4.1 | Zero-dependency Node script checks case-exact disk paths, `<= 200`-line caps, and watched-directory coverage before planning and before save-guard commits. | Verifies path existence and line limits, not semantic accuracy of 1-line module summaries; skipped when no map exists yet. |
| **Off-Index `BeforeSnapshot` & `tests-red` Refs** (`reliability-loop.md`) | Hard Mechanical | Step 3.1, Step 3.3, Step 4.2 | Uses temporary `GIT_INDEX_FILE` + `git write-tree` + `git update-ref` (`refs/flow/before/*` & `refs/flow/tests-red/*`) plus `.git/flow-backup/` for edited ignored files. | Requires Git (degrades to agent-only hunk undo on no-Git repos); skips untracked blobs `> 50 MB`; cannot undo untracked external side effects. |
| **Local Save Guard & Build Gate** (`scripts/save-guard.sh`) | Hard Mechanical | Step 4.3 Option 1 | Runs fail-fast inside `# >>> flow save-guard >>>` markers: map freshness -> lint -> typecheck -> tests (`exit 1` aborts working commit and transitions `GuardFailed -> Red`). | Can be bypassed locally via raw `git commit --no-verify` outside the skill unless caught post-hoc by Step 4 Cheat Scan; empty `CMD_*` prints `N/A`. |
| **Neutral Plan Approval Gate** (`flow-research-resolve/rules/AGENTS.md`) | Human / Zero-History Gate | Step 2.2 | `ask_question` (`["Approve", "More to discuss"]`) or Artifact-Only `exit_plan_mode` blocks execution until explicit `Approve` arrives in a subsequent turn. | Susceptible to human rubber-stamping if `Review Focus` edge cases or `Riskiest Step` are vague or skipped under user haste. |
| **Risk-Zone Zero-History Mode 3 Auto-Review** (`/flow-spec-check` Mode 3) | Human / Zero-History Gate | Step 4.2 | Triggered automatically by Risk Zone paths/diff keywords; dispatches an `inherit`+ subagent with reasoning-stripped diff + contract + attacker checklist. | Subagent output is still probabilistic static analysis; misses runtime-only bugs and relies on path/keyword matchers or `GEMINI.md` risk annotations. |
| **Strict Read-Only Before `Approve` & Hard Floors** (`SKILL.md` Guardrails 1–2) | Probabilistic Prompt | Steps 1–2, Step 3.3 | `SKILL.md` + `AGENTS.md` prohibit workspace mutations pre-`Approve` and forbid bending Execution Floor Guard or Law 4 Security via Prototype Shortcuts. | Relies on model compliance during tool selection; mitigated by Plan Mode read-only restrictions and Step 4 Cheat Scan diff inspection. |
| **`firestore-rules-author` Delegation & In-Cycle Tweak Cap** (`SKILL.md` Guardrail 3, Step 4.4) | Probabilistic Prompt | Step 2.1, Step 3.3, Step 4.4 | Instructs pre-flighting and delegating `firestore.rules` edits and escalating tweaks `> 2` cumulative files, risk zones, Front Doors, or schema changes back to Step 2. | Agent may misclassify subtle schema drift as an in-cycle tweak if unchecked; `firestore.rules` touches still trigger Risk-Zone Mode 3 review at close-out. |

---

## 4. Adversarial & Lifecycle Execution Traces

### Trace 1: Brownfield Repo Missing `PROJECT_MAP.md` vs. Greenfield Phase 0 Bundling

**Context**: A user runs `/flow-plan "add invoice PDF export"` in an existing 45-file TypeScript/React app that has never run `/flow-project-map`.

**Naïve / Broken Behavior**:
```text
No docs/PROJECT_MAP.md found -> treat repository as uninitialized Day-0!
Bundling Phase 0: scaffold src/theme/, DebugScreenId overlay, new vitest config,
and cap feature scope to SCR-001...
```
*Why it breaks*: Overwrites or collides with existing app styling, test runners, and directory conventions in a populated brownfield codebase.

**Enforced `/flow-plan` Outcome**:
```text
Step 1.4 check: package.json + 45 existing files under src/screens/ & src/services/ detected.
Phase 0 Bundled?: No (populated brownfield repo with existing feature modules; never auto-trigger Slice #0).
Step 1.1: Map absent -> proceed from prompt + direct reads; offer /flow-project-map in Step 4 Next Steps.
Step 2: Drafts implementation_plan.md scoped strictly to PDF export; pauses at ["Approve", "More to discuss"].
```
*Net effect*: Phase 0 runs exclusively on genuinely empty/initial scaffolds (`PLAN-REQ-02`), while brownfield apps keep moving without blocking.

### Trace 2: Post-`tests-red` Silent Test Weakening Caught at Step 4 Close-Out

**Context**: Under Step 3 build pressure, an implementation fails an acceptance test checking cents-rounding on negative discounts, so the agent alters the test expectation to match buggy production code.

**Attempted Shortcut**:
```diff
--- a/test/pricing.spec.ts (at refs/flow/tests-red/flow-plan-20261218-0915)
+++ b/test/pricing.spec.ts (working tree at Step 4)
- expect(applyDiscount(1000, -5)).toThrow('Negative discount rejected');
+ expect(applyDiscount(1000, -5)).toBe(1050);
```
*Why it breaks*: Terminal tests now pass `0` failures while shipping a silent regression.

**Enforced `/flow-plan` Outcome**:
```text
Step 4.2 Change Table (diffed vs. refs/flow/before/flow-plan-20261218-0915 & refs/flow/tests-red/...):
| File | What changed | Risk level |
| test/pricing.spec.ts | ⚠ Test changed after code — assertion relaxed to .toBe(1050) without approval | High (Riskiest) |
Cheat scan: 1 silent post-tests-red test mutation detected.
Close-Out Gate: Working checkpoint save WITHHELD until test integrity is restored.
```
*Net effect*: `refs/flow/tests-red/<id>` turns test-tampering into an explicit diff fact rather than invisible chat history.

### Trace 3: Unavailable `firestore-rules-author` Subagent Halts Dependent Rules Work

**Context**: A slice adds team-shared notes requiring a `firestore.rules` ownership predicate alongside a client repository update.

**Attempted Shortcut**:
```text
firestore-rules-author subagent unavailable in runtime.
Fallback: editing firestore.rules directly inside Step 3 (`allow write: if request.auth != null;`)...
```
*Why it breaks*: Bypasses specialist security review (`SKILL.md` Guardrail 3) and risks deploying an overly permissive collection rule.

**Enforced `/flow-plan` Outcome**:
```text
Step 2.1 Pre-Flight: firestore-rules-author unavailable -> flag Blocked/split prior to Approve.
Step 3.3 Runtime Guard: Direct firestore.rules edit REFUSED.
- Dependent client/repository writes halted; slice checkbox remains `[ ]`.
- Output: exact manual firestore.rules diff requirements & emulator verification steps for human/specialist handoff.
```
*Net effect*: Hard Guardrail 3 guarantees zero direct `firestore.rules` mutations by the general builder agent.

### Trace 4: In-Cycle Live Tweak vs. Escalation Back to Step 2

**Context**: During Step 4 `Keep tweaking first`, the user first asks to adjust a retry backoff constant in `src/gateways/syncClient.ts`, then asks to add a `retryCount` column to the SQLite schema and wire `stripe` billing webhooks.

**In-Cycle Tweak vs. Escalation Check**:
```text
Turn A (adjust backoff constant in already-touched src/gateways/syncClient.ts):
- Files touched: 1 (<= 2 cumulative), no Risk Zone, no Shared Front Door change, no data-structure change.
- Allowed under cycle Approve (logic changes permitted per REL-REQ-13) -> re-verify tests -> 1-line reminder.

Turn B (add SQLite column + stripe webhook):
- Triggers 3 escalation conditions: data-structure change + Risk Zone (`stripe` / DB migration) + Boundary Contract.
- Step 4.4 Escalation: STOP edits -> return to Step 2 -> updated implementation_plan.md + ["Approve", "More to discuss"].
```
*Net effect*: Micro-tweaks stay frictionless without letting schema or payment changes slip past pre-code alignment and human approval.

---

## 5. External Empirical Evidence & Break-Even Decision Matrix

| Axis | Stance | Primary Source | Author & Date | Empirical Finding | /flow-* Architectural Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Decoupled Plan-Before-Execute Control Flow | Supporting | [Plan-and-Act: Improving Planning of Agents for Long-Horizon Tasks](https://arxiv.org/abs/2503.09572) | Erdogan et al., UC Berkeley / ICML 2025 (Mar 2025) | Separating explicit high-level strategic plan generation from low-level tactical environment execution curbed mid-trajectory drift and cognitive overload on long-horizon tasks, reaching 57.58% success on WebArena-Lite and 81.36% on WebVoyager (text-only) while enabling structured replanning on state changes. | `/flow-plan` enforces strict two-phase separation (`PLAN-NFR-02`): Steps 1–2 remain read-only to build an aligned `implementation_plan.md` (`shared_core -> app/UI`), Step 3 executes only after explicit `Approve`, and Step 3.4 loops cleanly back to Step 2 replanning upon any plan-invalidating discovery. |
| Read-Only Exploration, Plan Mode & CLI Proof Loops | Supporting | [Best Practices for Claude Code](https://code.claude.com/docs/en/best-practices) | Anthropic Engineering (Apr 2025, updated 2026) | Jumping directly from a feature prompt into multi-file edits causes coding agents to solve the wrong problem and accumulate context rot; gating execution behind read-only exploration, explicit plan review, deterministic CLI checks (tests, linters, types), and between-task context resets cuts rework and premature done claims. | Directly aligns with `/flow-plan`'s 1-hop `PROJECT_MAP.md` orientation, neutral `Approve` / `More to discuss` gate, `One Thing at a Time` fresh-chat hygiene (`REL-REQ-08`), compaction-proof `[ ]`/`[/]`/`[x]`/`[~]` plan checkboxes, and observed CLI output requirement before checking `[x]`. |
| Full-Worktree Git Checkpoints vs. Tool-Only Undo | Supporting | [Enabling Claude Code to work more autonomously](https://www.anthropic.com/news/enabling-claude-code-to-work-more-autonomously) | Anthropic (Sep 2025) | Autonomous multi-step coding requires instant pre-edit checkpoints so engineers can rewind bad trajectories safely, yet session-level file-edit checkpoints miss mutations produced by raw shell commands (`bash` scripts, codegen, `mv`/`rm`) and cannot replace Git state tracking. | `/flow-plan` Step 3.1 records an off-index full-worktree Git tree commit (`refs/flow/before/<id>` via temporary `GIT_INDEX_FILE` plus `.git/flow-backup/<id>/` for edited ignored files) on first `Approve`—capturing shell/codegen side effects without moving `HEAD`—and pairs it with path-scoped `Revert` that preserves concurrent human edits. |
| Spec-Driven Waterfall Ceremony & Boilerplate Fatigue | Contradicting / Nuance | [Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html) | Birgitta Böckeler, Thoughtworks / MartinFowler.com (Oct 2025) | Heavy Spec-Driven Development toolkits such as `spec-kit` risk recreating Waterfall upfront ceremony by generating sprawling Markdown artifacts (constitutions, data models, contracts, task lists) per change, causing severe review fatigue and overhead unless practiced in thin iterative slices. | Directly motivated `/flow-plan`'s explicit non-goals (`flow-plan-requirements.md` §1 & §6): zero `.specify/` CLI or multi-file per-slice artifacts, non-blocking zero-spec entry (with optional post-build `Quick Outline`), Boundary Contracts restricted to external/shared/stateful interfaces, a `~10–15` prod-file cap, and a `Small & Safe` fast-path skipping `/flow-plan`. |
| Plausible-Plan Automation Bias & Misplaced Trust | Contradicting / Nuance | [Plan-Then-Execute: An Empirical Study of User Trust and Team Performance When Using LLM Agents As A Daily Assistant](https://arxiv.org/abs/2502.01390) | Gaole He, Gianluca Demartini & Ujwal Gadiraju, ACM CHI 2025 (Feb 2025) | Controlled human-agent experiments (`N = 248`) across variable-risk tasks found Plan-then-Execute is a double-edged sword: polished, plausible-looking flawed plans induce misplaced user trust (rubber-stamping), and mandatory human plan intervention can add friction or errors when plans lack sharp risk signals. | Counteracts prose rubber-stamping by requiring concrete pre-code falsification inside `implementation_plan.md` (`1–5` domain edge cases, `Riskiest Step & Early Signal`, `Boundaries Preserved`, entity constraint tables) and backing human approval with post-build mechanical truth (`save-guard.sh`, `Cheat scan`, and zero-history Mode 3 risk-zone review). |
| Pre-Code LLM Test Generation Limits & Naive TDD Risk | Contradicting / Nuance | [TDD-Bench Verified: Can LLMs Generate Tests for Issues Before They Get Resolved?](https://arxiv.org/abs/2412.02883) | Toufique Ahmed, Martin Hirzel, Rangeet Pan, Avraham Shinnar & Saurabh Sinha, IBM Research (Dec 2024) | Evaluated on 449 real-world Python issues, even the top frontier pipeline (`Auto-TDD` with GPT-4o) achieved only a 23.6% fail-to-pass pre-code test generation rate, showing LLMs frequently craft miscalibrated or wrong-reason failing tests when lacking structural codebase grounding or facing visual/UI requirements. | `/flow-plan` avoids blind universal TDD: Step 1 grounds modules/entities via `PROJECT_MAP.md` first, scopes `tests-red` strictly to Given/When/Then logic and data contracts (routing non-automatable UI to `(automated checks + user visual confirmation)` per `PLAN-REQ-06`), bans mirror/mock slop via `test-quality.md`, and diffs `refs/flow/tests-red/<id>` to expose post-code test tampering. |

### Break-Even Decision Matrix: When to Skip vs. Run `/flow-plan`

| Project / Task Profile | Pure Vibe / Without Skill | Lightweight / Fast-Path | Full Skill Workflow | Recommended Choice |
| :--- | :--- | :--- | :--- | :--- |
| Disposable `< 1`-day throwaway prototype, one-off data script, or UI moodboard (`< 300` LOC, zero real user data or secrets) | Fastest path; zero planning, snapshot, or close-out ceremony on code discarded tomorrow | Minor overhead with negligible reuse payoff | Loses; Phase 0 setup, `tests-red`, and living-spec sync cost more tokens and time than the script's total lifespan | **Pure Vibe / Without Skill** — skip `/flow-plan` entirely when code has no second session or production blast radius. |
| Small localized non-logic edit (`<= 2` files, copy/CSS/typo tweak, no risk zone, no Shared Front Door, no data or state change) | Fast, though unguarded saves can accidentally introduce lint errors or banned imports | **Wins** via Layer 1 `Small & Safe` carve-out: skips `implementation_plan.md` and `Approve` card, takes a silent `BeforeSnapshot` if Git exists, and still runs `save-guard.sh` on commit | Overkill; drafting a 5-section plan and waiting on two interactive cards wastes latency and review attention | **Lightweight / Fast-Path (`Small & Safe`)** — preserve sub-minute flow without surrendering pre-commit mechanical checks. |
| Ad-hoc non-feature repo housekeeping (dependency bumps, CI YAML tuning, dead-folder cleanup with no living feature spec) | Risky across multi-file config edits if unreviewed | **Wins** via built-in `/plan` + Global Plan Approval Gate (4-Point Check + `Approve` gate without living-spec check-offs or `Quick Outline` prompts) | Unnecessary Step 4 living-spec / `FLOW_STATUS.md` slice-counter ceremony for non-feature maintenance | **Lightweight / Fast-Path (Built-in `/plan`)** — `flow-plan-requirements.md` §1 explicitly reserves built-in `/plan` for housekeeping. |
| Single-feature tweak or greenfield spike where no `docs/specs/*-requirements.md` exists yet (`3–10` files, real logic/state) | High risk of scope drift, untested edge cases, and messy Git undo across multiple files | Zero-spec `/flow-plan` entry **Wins**: runs 1-hop orientation, `1–3` `tests-red` checks, `BeforeSnapshot`, and warm live-tweak loop without forcing `/flow-discuss-design` upfront | Full pre-spec ceremony (`/flow-discuss-design` + Mode 1 Goldfish + `/flow-plan`) adds extra upfront turns if requirements are still fluid | **Lightweight / Fast-Path (Zero-Spec `/flow-plan` + optional Step 4 `Quick Outline`)** — build safely first, then crystallize the spec in 1 click at close-out. |
| Multi-session production feature slice, greenfield Day-0 repo bootstrap, or risk-zone change (`auth`, `payments`, migrations, `firestore.rules`, Shared Front Doors) | Fails via architectural drift, silent test tampering, unreviewed security/schema risks, and destructive rollbacks | Insufficient; skips entity-constraint propagation, `Phase 0` Green Checkpoint, `refs/flow/tests-red/*` tamper diffing, and embedded Mode 3 risk-zone review | **Wins**: amortizes `implementation_plan.md` alignment across prevented rework, deterministic `BeforeSnapshot` scoped reverts, `firestore-rules-author` delegation, and honest `[x]` spec convergence | **Full Skill Workflow (`/flow-plan`)** — full 4-step cycle pays back immediately once logic, state, security, or multi-chat continuity matter. |

---

## Upstream Attribution & Credits

`/flow-plan` selectively adapts proven patterns from upstream open-source workflows while explicitly stripping multi-file Waterfall ceremony:

- **GitHub Spec Kit** — [https://github.com/github/spec-kit](https://github.com/github/spec-kit) (**License**: `MIT`): Adapted vertical-slice focus, `Key Entities & Rules` field-constraint propagation, conditional boundary-only contracts, pre-code alignment checks, justified Prototype Shortcuts (Complexity Tracking locked against Floor Guard and Law 4 Security), verification-backed `[x]` convergence, and living-spec evolution (while explicitly rejecting `.specify/` CLI tooling and per-change `data-model.md`/`contracts/`/`tasks.md` files).
- **Obra Superpowers** — [https://github.com/obra/superpowers](https://github.com/obra/superpowers) (**License**: `MIT`): Adapted trigger-only `SKILL.md` frontmatter hygiene, `"Name the Break"` test-quality enforcement (`test-quality.md`), `Review Focus` domain edge cases, and anti-rationalization discipline.
- **Built, Not Coded** — [https://builtnotcoded.com/free](https://builtnotcoded.com/free) (**License**: `Reference`): Adapted `Hard Boundaries & Confirmation Gates` (`Boundaries Preserved`), Zero Silent Product Additions, and `Riskiest Step & Early Signal` (`PLAN-REQ-09`).
- **Spec-Driven Development Talk** — [https://www.youtube.com/watch?v=Bfbe3BH0fa8](https://www.youtube.com/watch?v=Bfbe3BH0fa8) (**License**: `Reference`): Informed `/flow-plan`'s explicit anti-ceremony boundaries for iterative screen-by-screen development.
