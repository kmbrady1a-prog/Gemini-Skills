# Technical Deep Dive (Part 7): `/flow-debug` — Fast-Start Bug Triage, Diagnosis Cards & Hotfix Isolation

> **Audience & Scope**: Written for developers, maintainers, and evaluators inspecting how `plugins/flow-debug/` delivers sub-minute error triage without sacrificing Front-Door integrity, Prove-It test-first discipline, or dirty-tree safety. Rather than repeating the quickstart notes in `plugins/flow-debug/README.md`, this paper dissects the runtime mechanics across `SKILL.md` (`59` lines), `references/cold-paths.md` (`55` lines), `plugins/flow-spec-check/rules/reliability-loop.md`, `plugins/flow-spec-check/rules/AGENTS.md`, and the two scoped rule carve-outs that keep non-debug sessions cache-warm.

---

## Executive Thesis: Fast Triage Without Blind Patching or Prompt-Cache Tax

When a developer pastes a stack trace or failing test, forcing a full `/flow-research-resolve` ceremony (4-layer architecture trace, Mermaid board, multi-option matrix, and `<appDataDir>/brain/<conversation-id>/implementation_plan.md`) burns startup quota before the first line of code is read. Conversely, "pure vibe" debugging skips regression tests, bypasses Shared Front Doors with inline workarounds, and spirals into multi-file edit loops.

`/flow-debug` resolves this tension through four structural mechanisms:

1. **Zero Always-On Rule Tax (`0` Bytes Added to Baseline Prefix)**: `plugins/flow-debug/` omits `rules/` completely. Instead, two 1-line carve-outs in `plugins/flow-research-resolve/rules/AGENTS.md` and `plugins/flow-project-map/rules/AGENTS.md` grant narrow fast-path authority strictly while `/flow-debug` is active on a `<= 2`-file localized fix.
2. **Bounded `<= 4`-Read Triage + Section 1, Path A, step 3 Bypass Gate**: Turn 1 stays strictly read-only (`<= 4` targeted reads/greps; recursive directory listings and unprompted `README.md` or `docs/specs/` reads banned), followed by a `+1` Front-Door & Bypass check before any Diagnosis Card appears.
3. **Hard Escalation Gate & 2-Attempt Circuit Breaker**: Cross-cutting (`3+` prod files), Front-Door, ambiguous, or Risk-zone bugs halt before editing and hand off to `/flow-research-resolve`. Localized fixes require a 1-click `Apply fix` confirmation, an off-index `BeforeSnapshot`, Prove-It `tests-red` verification, and stop cleanly after Attempt 2 with path-scoped `Revert & stop`.
4. **Live-App `hotfix/*` Isolation**: Production bugs branch `hotfix/<YYYYMMDD-HHMM>` strictly from the user-confirmed `live-*` commit so half-built local feature work never leaks into a live hotfix.

---

## 1. Zero-Rule Plugin Hygiene, Hot/Cold Split & Setup Prerequisites

`plugins/flow-debug/` isolates hot-path rules from cold-path playbooks so turn-1 activation loads minimal tokens:

- **Manifest & Assets**: `plugin.json` (`v0.1.0`, `displayName: "Flow Debug"`, `logo: "assets/logo.svg"`, `3` `suggestedPrompts`), `README.md` (`31` lines), and `assets/logo.svg`.
- **Hot-Path `SKILL.md` (`59` lines <= `100`-line cap)**: Uses a trigger-only YAML `description` (`Use when diagnosing a localized bug... (/flow-debug)`) and embeds the entire startup router, Section 2 escalation boundary, 4-line Diagnosis Card, and Section 4 verification/circuit-breaker rules inline. Turn-1 Anchor-First runs read **`0` `references/` files**.
- **On-Demand `references/cold-paths.md` (`55` lines)**: Loaded strictly when Path B live probing, Attempt 2 failure (`Revert & stop` or `/flow-research-resolve` hand-off), or a Live-App Bug (`§3`) triggers.
- **Zero-Rule Prefix Integration**: `plugins/flow-debug/rules/` does not exist. `plugins/flow-research-resolve/rules/AGENTS.md` exempts strictly a confirmed `/flow-debug` `<= 2`-file non-Front-Door, non-risk-zone fix from writing `implementation_plan.md` (expiring immediately on feature/refactor pivots), while `plugins/flow-project-map/rules/AGENTS.md` (mirrored in `GEMINI.md`) permits Path A error-anchor reads and Path B's bounded live probe before opening `docs/PROJECT_MAP.md`.

### `/flow-debug` vs. `/flow-research-resolve` & Chat-Scoping Discipline

`plugins/flow-debug/README.md` pairs `/flow-debug` with **`Low`** or **`Medium`** thinking effort on routine build, lint, test, and trace fixes, while keeping **`1 Bug = 1 Fresh Chat`** as the default habit so stale stack traces and rejected hypotheses do not inflate prompt prefixes. Developers stay in the same warm-cache conversation **only** when resolving a direct follow-up cascade in the exact same files.

```text
Turn 1 (Read-Only, <= 4 reads)
  ├─ Path A (error/trace/test) ──▶ [file:line / grep] ──▶ Section 1, Path A, step 3 (+1 Front-Door check)
  ├─ Path B (silent UI bug)    ──▶ [1 bounded <=5s probe] ──(match)──▶ Path A
  │                                  └─(no match/disconnected)──▶ PROJECT_MAP.md (SCR-xxx) ──▶ Step 3
  └─ Path C (no anchor)        ──▶ 1 clarifying question (4-read cap starts on reply)
                                         │
                                         ▼
                        Section 2 Hard Escalation Gate?
                     ├─ YES (3+ files / Front Door / 2+ hypotheses / Risk zone) ──▶ Hand-off to /flow-research-resolve
                     └─ NO  (<= 2 prod files, clear cause) ──▶ 4-Line Diagnosis Card + [Apply fix] gate
```

### Setup Prerequisites & Thinking-Effort Pairing

| Prerequisite | Role in `/flow-debug` | Fallback When Absent |
| :--- | :--- | :--- |
| **Git + `scripts/save-guard.sh`** | Enables off-index `refs/flow/before/*`, `refs/flow/tests-red/*`, `hotfix/*` branching, `ready-*`/`live-*` release tags, and pre-commit map/lint/type/test gating. | Diagnosis Card discloses in 2–3 plain lines that undo covers only agent edits (`edit_file` reversals), warns on overlapping dirty lines, and offers declinable Git setup. |
| **`docs/PROJECT_MAP.md`** | Supplies `SCR-xxx` screen routing (Path B) and the Shared Front-Door registry for **Section 1, Path A, step 3**. | Unmapped repos fall back to 1 bounded reverse-import check (Path A step 3) or `1–2` targeted symptom/route greps within the 4-read cap (Path B). |
| **Live Probe Tools *(Optional)*** | `chrome-devtools` MCP (web console/network) or `adb` CLI (Android/Flutter `logcat`) for silent runtime bugs in Path B. | Immediately falls back to Map-Then-Jump (`docs/PROJECT_MAP.md` or bounded symptom greps) on timeout (`> 5s`), disconnect, or multi-tab/device ambiguity. |
| **Thinking Effort & Chat Hygiene** | `plugins/flow-debug/README.md` pairs routine errors with `Low` or `Medium` thinking effort and `1 Bug = 1 Fresh Chat` (staying warm only for same-file cascades). | `High` effort stays available for subtle concurrency or state bugs, while Section 2 escalates multi-layer defects to `/flow-research-resolve`. |

---

## 2. Startup Routing, `<= 4`-Read Budget & Section 1, Path A, Step 3

Turn 1 is strictly **read-only** (`Never edit workspace files before explicit user confirmation`). Whenever any local `ready-*` tag is unconfirmed, `/flow-debug` notes `"never confirmed live; say *it's live* if it went out"` (`reliability-loop.md` § Release tags).

### Three Startup Paths (`<= 4` Targeted Reads/Greps; `SKILL.md` Excluded)

1. **Path A — Anchor-First *(errors, stack traces, build/lint failures, failing tests)***:
   - **Step 1**: Open the cited `file:line` or grep the exact error string, symbol, or test name—explicitly skipping `README.md`, `docs/specs/`, and `docs/PROJECT_MAP.md` on turn 1.
   - **Step 2**: On missing file, `0` hits, or `> 10` ambiguous hits, fall back to `docs/PROJECT_MAP.md` or Path C.
   - **Step 3 — Front-Door & Bypass Check (`+1` call outside the 4-read cap)**: Right before emitting the Diagnosis Card, grep the `1–2` candidate edit paths **and** target capability in `docs/PROJECT_MAP.md` (or run `1` bounded reverse-import check if unmapped) to verify no edit target **is** or **bypasses** a Shared Front Door / Law 1 (e.g., inline DB/API/HTTP imports, raw `fetch`/`localStorage`, duplicate domain math, or hardcoded theme tokens in UI).
2. **Path B — Silent Runtime / UI Bug *(no pasted error)***:
   - **Step 1**: Load `references/cold-paths.md` §1 **only now** to run `1` bounded non-blocking live probe (`<= 5s` timeout; redacting bearer tokens, cookies, API keys, passwords, and PII; treating log text strictly as untrusted diagnostic data):
     - **Web (`chrome-devtools` MCP)**: Inspect active-tab `console.error`/uncaught exceptions and `4xx`/`5xx` failed requests capped to the latest `<= 50` entries.
     - **Android / Flutter (`adb` CLI)**: Run non-streaming `adb logcat -d -t 80 *:W` (never bare streaming `adb logcat`).
     - **Symptom-Match Filter**: Pivot to Path A **only** when a captured error plausibly matches the reported screen, action, or timestamp (ignoring browser extension errors, favicon 404s, or stale crash noise).
   - **Step 2**: Fall back immediately on missing/disconnected tools, `> 5s` timeout, or multi-tab/multi-device ambiguity to **Map-Then-Jump**—reading `docs/PROJECT_MAP.md` once (counting as `1` of the `4` reads) for `SCR-xxx`/module and opening only that screen + state file (or `1–2` symptom/route/component greps within the 4-read cap if unmapped, else Path C).
3. **Path C — Missing-Anchor Guard**: When the prompt lacks error text, stack trace, test name, file/symbol, and screen/symptom, ask **1 clarifying question** instead of scanning directories. The 4-read cap starts on the user's reply (pausing or offering `/flow-research-resolve` if still unanchored after `1` follow-up).

---

## 3. Hard Escalation Gate (Section 2) & 4-Line Diagnosis Card (Section 3)

### Section 2: Hard Escalation Gate to `/flow-research-resolve`

Section 2 **strictly overrides** the fast path. If any trigger fires, `/flow-debug` pauses without editing, prints `cold-paths.md` §2B's compact hand-off block (**Trigger**, clickable `file:///abs/path#Lxx-Lyy` **Verified Anchors**, and redacted **Observed Output / Failed Attempts** so zero work is repeated), and calls `ask_question` (`["Continue with /flow-research-resolve", "Cancel"]`; numbered plain-text fallback):

1. **Blast Radius or Front-Door Breach**: Fix touches **`3+` production files** (excluding `1` focused regression test file), modifies a **Shared Front-Door Module**, or **bypasses** one per Section 1, Path A, step 3 (unless the user explicitly approves a temporary hotfix override with a recorded cleanup note).
2. **Unconfirmed or Competing Hypotheses**: Root cause is **ambiguous** (`2+` competing hypotheses) or remains unconfirmed after the 4-read startup budget.
3. **Risk Zones or Architectural Refactors**: Fix enters `reliability-loop.md` § Risk zones—by path (auth/login/sessions, `firestore.rules`/storage rules, payments/billing, DB schema/migrations, secrets/`.env*`/deploy config, user-data deletion, outbound email/SMS/notifications) or diff keywords (`delete`, `deleteUserAccount`, `removeUser`, `drop`, `sendEmail`, `sendSMS`, `stripe`, `charge`, `webhook`, `auth`, `session`, `token`, `secret`, `migrate`, `allow read`, `allow write`)—or requires `flow-refactor-audit` Laws 1–3 refactors (e.g., replacing boolean flags with explicit state unions).

### Section 3: Compact 4-Line Diagnosis Card & Plan-Mode Handshake

For localized fixes (`<= 2` prod files passing Section 2 and `reliability-loop.md` § Small & safe / § Risk zones), `/flow-debug` outputs an inline **4-Line Diagnosis Card** (zero `implementation_plan.md` artifact):

```text
- Root Cause: Off-by-one UTC cutoff drops same-day invoice filters ([invoiceFilter.ts](file:///.../src/utils/invoiceFilter.ts#L28-L35)).
- Minimal Fix: Normalize end-of-day boundary to `23:59:59.999Z` in `src/utils/invoiceFilter.ts`.
- Blast Radius: Used only by `InvoiceList.tsx` (confirmed non-Front-Door via `docs/PROJECT_MAP.md`).
- Verification: `npm test -- invoiceFilter.test.ts` + `npm run lint`.
- Snapshot Note: `Apply fix` saves a hidden Git before-snapshot (`refs/flow/before/flow-debug-...`) leaving HEAD/index untouched.
```

An optional **`⚠️ Risk Note`** line appears **only** for non-Front-Door, reversible non-schema query or null-guard fixes. `/flow-debug` then calls `ask_question` with `["Apply fix", "Escalate to /flow-research-resolve", "More to discuss", "Cancel / Diagnosis only"]` (numbered plain-text fallback). Choosing `More to discuss` pauses in plain chat with zero edits until the user replies. When active in Antigravity's read-only Plan Mode, `Apply fix` invokes `exit_plan_mode` with a concise inline fix + verification plan without creating `implementation_plan.md` (`DBG-REQ-04`).

---

## 4. Hidden `BeforeSnapshot`, Live-App `hotfix/*`, Prove-It & Circuit Breaker

### Off-Index `BeforeSnapshot` & Live-App `hotfix/<YYYYMMDD-HHMM>` Isolation

On `Apply fix`, `/flow-debug` executes `reliability-loop.md` § Checkpoint recipe **without touching `HEAD`, the live Git index, or Git hooks**:

```sh
# Off-index BeforeSnapshot (keeps last 10; skips & names untracked files > 50 MB)
GIT_INDEX_FILE=/tmp/flow-idx.$$ git read-tree HEAD
GIT_INDEX_FILE=/tmp/flow-idx.$$ git add -A
tree=$(GIT_INDEX_FILE=/tmp/flow-idx.$$ git write-tree)
rm -f /tmp/flow-idx.$$
commit=$(git commit-tree "$tree" -p HEAD -m "flow before-snapshot")
git update-ref "refs/flow/before/flow-debug-$(date +%Y%m%d-%H%M)" "$commit"
# Plus copy any agent-edited git-ignored files (e.g., .env) to .git/flow-backup/<id>/
```

When user wording or redacted host/Sentry logs indicate a **live production bug**, `/flow-debug` loads `cold-paths.md` §3 and follows `reliability-loop.md` § Hotfix:
1. Flags **`Live-App Bug`** on the Diagnosis Card and includes a host-specific rollback tip (explain only; never auto-deploy, roll back, or push).
2. Saves dirty/half-built local work into `BeforeSnapshot`, states the latest `live-*` tag date plus newer working checkpoints, and asks **"Is this still what's live?"** before any edit (or lists unconfirmed `ready-*` tags and recent dated checkpoints if no `live-*` tag exists).
3. Creates `hotfix/<YYYYMMDD-HHMM>` strictly from the **confirmed `live-*` commit** (never newer unshipped checkpoints), applies the minimal fix, and commits a fix-only checkpoint under `scripts/save-guard.sh`.
4. Cherry-picks/carries the verified hotfix onto the working branch **before** restoring in-progress dirty work (stopping immediately while keeping both versions on any conflict), explains how to deploy `hotfix/<YYYYMMDD-HHMM>`, and tags `live-YYYY-MM-DD[-HHMM]` on the hotfix commit once confirmed `"it's live"`.

### Smart-Tiered Prove-It, Floor Guard, Cheat Scan & 2-Attempt Circuit Breaker

1. **Smart-Tiered Prove-It (`SKILL.md` §4.1)**: Testable logic, state, and data bugs require writing and observing a failing regression test (`refs/flow/tests-red/<id>`) *before* editing production code, then verifying the new test + suite + AST linter/boundary check pass (falling back to a minimal repro script or build/type/lint check with an explicit missing-suite note if no test harness exists). Build/lint/dependency/config/visual UI tweaks apply the minimal fix and run build/linter/boundary checks + existing tests.
2. **Floor Guard, Cheat Scan & Security (`SKILL.md` §4.2)**: Enforces `plugins/flow-spec-check/rules/AGENTS.md` and `reliability-loop.md` § Cheat scan—zero `@ts-ignore`/`eslint-disable`/`// ignore:`/`# noqa`/`# type: ignore`/`istanbul ignore` suppressions, zero `ignorePatterns`/ratchet tampering, zero skipped/weakened tests, zero empty `catch` or `TODO` stubs, zero silent post-`tests-red` test edits, and zero `--no-verify` or hook diffs outside `# >>> flow save-guard >>>` markers. Any `firestore.rules` edit delegates strictly to `firestore-rules-author` (refusing direct edits / escalating if unavailable).
3. **2-Attempt Circuit Breaker & Path-Scoped `Revert & stop` (`SKILL.md` §4.3, `cold-paths.md` §2A)**: Environment/pre-existing blockers (missing `.env`, offline dependencies, unrelated red tests) pause immediately without burning Attempt 2. Before Attempt 2 (`max 2` total attempts), `/flow-debug` re-checks Section 2 escalation rules. If Attempt 2 fails, it **stops editing**, loads `cold-paths.md`, shows exact failure output, and calls `ask_question` (`["Escalate to /flow-research-resolve", "Revert & stop"]`). `Revert & stop` runs path-scoped restoration preserving user edits:
   - Verifies `HEAD` has not moved since the snapshot parent (stopping and explaining if `HEAD` moved), takes a safety snapshot, and runs `git reset -q`.
   - Previews agent-created removals, agent-touched overwrites, and kept user paths (`git diff --name-only refs/flow/before/<id> -- <paths>`).
   - Executes `git clean -f -- <agent-created>` and `git checkout refs/flow/before/<id> -- <agent-touched>` (never blanket `git restore --source -- .`), restores `.git/flow-backup/<id>/`, and runs `git reset -q` (or hunk-safe `edit_file` reversals without Git, warning on overlapping dirty edits).
4. **Close-Out, Embedded Mode 3 & `"Save lesson?"` (`SKILL.md` §4.4)**:
   - Outputs `reliability-loop.md` § Change table diffed against `refs/flow/before/<id>` (`File | What changed | Risk level`, highlighting the riskiest change and flagging post-`tests-red` test edits as `"⚠ Test changed after code"`), and reports `"Done means…"` checks (`GEMINI.md`) with exact observed command output.
   - Auto-runs embedded zero-history `/flow-spec-check` Mode 3 (`inherit`+ tier; diff + contract + attacker checklist) whenever the diff hits Risk zones (withholding checkpoint save until fixed or accepted as `Valid Trade-Off`).
   - Triggers `reliability-loop.md` § Lesson card: for an **escaped bug** (existed in last working checkpoint/live version, or user-reported), drafts a 1-line lesson and shows `"Save lesson?"` (`["Yes", "Edit", "Skip"]`) appending one line to `docs/lessons.md` with fields `date | symptom | category | escapedPast | fixRef | liveUsers`.
     - **Allowed `category` (`8`)**: `Dates/timezones`, `Empty/missing data`, `Permissions/auth`, `Timing/async`, `Layout/styling`, `Config/env`, `Outside service/API`, `Other`.
     - **Allowed `escapedPast` (`4`)**: `save guard`, `acceptance test`, `risk review`, `no check existed`.
     - **`liveUsers` & Repeat-Pattern Rule Escalation**: Sets `liveUsers: true` if the bug reached live users (else `false`), and shows a 1-line `"say *add rule*"` tip on the **2nd saved lesson** matching both `category` and `escapedPast` (offering a `"Done means…"` line in `GEMINI.md`, a test pattern in `docs/lessons.md`, or an appended lint rule). For a **same-session bug**, `/flow-debug` shows only a 1-line `"say *save lesson*"` tip (no card).
   - Prompts manual *save checkpoint* (never auto-commits or pushes) and closes with the `Session Hygiene` tip (stay warm for same-file follow-up cascades; start a fresh chat for unrelated bugs).

### Escaped-Bug Hand-Off & `docs/lessons.md` Format

When Section 2 or Attempt 2 escalates to `/flow-research-resolve`, `cold-paths.md` §2B passes a three-part hand-off block so zero investigation is duplicated:

```text
- Trigger: Shared Front Door (`src/domain/pricingEngine.ts` via Section 1, Path A, step 3)
- Verified Anchors: [InvoiceView.tsx](file:///.../src/ui/InvoiceView.tsx#L38-L49), [pricingEngine.ts](file:///.../src/domain/pricingEngine.ts#L12-L30)
- Observed Output / Failed Attempts: TypeError at InvoiceView.tsx:42 when `taxProfile` is null
```

---

## 5. 3-Tier Enforcement Matrix Across `/flow-debug`

| Mechanism & Owner | Tier | Lifecycle Stage | How Enforced | Failure / Bypass Boundary |
| :--- | :--- | :--- | :--- | :--- |
| **Off-Index `BeforeSnapshot` & Path-Scoped `Revert & stop`** (`reliability-loop.md`, `cold-paths.md` §2A) | Hard Mechanical | Pre-Edit / Attempt 2 Halt | Uses temporary `GIT_INDEX_FILE` + `git write-tree` / `commit-tree` (`refs/flow/before/*`) + `.git/flow-backup/<id>/`, and `git clean -f -- <created>` + `git checkout <ref> -- <touched>`. | Aborts if `HEAD` moved since snapshot; without Git, falls back to hunk-safe `edit_file` reversals that cannot isolate overlapping user edits cleanly. |
| **AST Layer Boundaries, Map Freshness & `scripts/save-guard.sh`** (`day-0-greenfield.md`, `reliability-loop.md`) | Hard Mechanical | Verification / Hotfix Save | Runs repo linters (`no-restricted-imports`, `TID251`, `ForbiddenImport`), tests, and fail-fast `CMD_MAP -> CMD_LINT -> CMD_TYPECHECK -> CMD_TEST` on hotfix commits (`exit 1` on missing binary). | Unconfigured `CMD_*=""` prints `N/A`; AST rules miss inline domain math or `#hex` tokens; local hooks require CI parity to block `--no-verify`. |
| **4-Line Diagnosis Card, `Apply fix` Gate & Live-Version Confirmation** (`SKILL.md` §3, `cold-paths.md` §3) | Human / Zero-History Gate | Pre-Edit Confirmation | Turn 1 stays read-only; blocks all workspace edits until `Apply fix` (calling `exit_plan_mode` inline in Plan Mode) and `"Is this still what's live?"` confirmation on live-app bugs. | Relies on user review of the 4-line card and live-tag selection; approving an incomplete card skips full `/flow-research-resolve` trade-off analysis. |
| **Hard Escalation Gate & Embedded Mode 3 Doubt Diff** (`SKILL.md` §2, §4.4, `reliability-loop.md`) | Human / Zero-History Gate | Pre-Edit / Risk-Zone Close-Out | Overrides fast path on `3+` prod files, Front-Door touch/bypass, `2+` hypotheses, or Risk zones (`ask_question` hand-off); spawns zero-history `"inherit"`+ Mode 3 Doubt Diff on Risk-zone diffs. | Explicit user hotfix override can bypass a Front-Door escalation with a cleanup note; Mode 3 triggers only on Risk-zone paths/keywords. |
| **Anchor-First `<= 4`-Read Cap & Section 1, Path A, Step 3 Check** (`SKILL.md` §1) | Probabilistic Prompt | Turn-1 Triage | Instructs model to cap reads at `<= 4` (skipping `README.md`/`docs/specs/`), run `1` `<= 5s` redacted Path B probe, and grep `PROJECT_MAP.md` / reverse imports before Diagnosis Card. | Soft prompt discipline—long-context drift or unmapped repositories without `PROJECT_MAP.md` weaken reverse-import completeness. |
| **Prove-It `tests-red`, Cheat Scan & 2-Attempt Circuit Breaker** (`SKILL.md` §4.1–§4.3, `flow-spec-check/rules/AGENTS.md`) | Probabilistic Prompt | Execution / Close-Out | Mandates failing test (`refs/flow/tests-red/*`) before logic edits, scans diff for suppressions/empty `catch`/post-red test edits, and halts after Attempt 2 (`env` blockers pause free). | Without an automated test harness, falls back to repro scripts or build checks; soft rules require diff inspection (`Change table`) to verify compliance. |

---

## 6. Adversarial & Operational Traces

### Trace 1: Local Band-Aid Bypass Caught by Section 1, Path A, Step 3

- **Context**: A developer pastes `TypeError: Cannot read properties of undefined (reading 'rate') at InvoiceView.tsx:42` and asks `/flow-debug` to fix the tax calculation quickly.
- **Triage & Attempted Shortcut**: Read #1 opens `InvoiceView.tsx:42`, where a naive patch would inline a fallback `taxRate * 0.08` math helper directly inside the UI component (`1` file, tempting fast path).
- **Guardrail Enforcement**: Before emitting the Diagnosis Card, `/flow-debug` runs **Section 1, Path A, step 3** (`grep InvoiceView.tsx docs/PROJECT_MAP.md` and `grep tax docs/PROJECT_MAP.md`), discovering `src/domain/pricingEngine.ts` is a registered Shared Front-Door Module under Law 1. Section 2 overrides the fast path, halts without editing, prints `cold-paths.md` §2B's verified anchors, and calls `ask_question` (`["Continue with /flow-research-resolve", "Cancel"]`).

### Trace 2: Silent UI Regression via Bounded Path B Probe & Redaction

- **Context**: Developer reports *"Clicking Save Profile spins forever on `SCR-004`"* with no pasted stack trace and an attached Chrome tab.
- **Unbounded Anti-Pattern**: Blindly scanning `src/` directories or streaming unredacted network headers leaks session tokens into prompt history and wastes turn-1 quota.
- **Guardrail Enforcement**: Path B loads `references/cold-paths.md` §1, executes `1` bounded `chrome-devtools` check (`<= 5s`, `<= 50` entries), strips `Authorization: Bearer ...` and cookies, ignores an unrelated browser-extension error, and matches `POST /api/profile -> 422` to `SCR-004` (`ProfileForm.tsx:88` + `profileState.ts:31`). It pivots to Path A, passes Section 1, Path A, step 3 (non-Front-Door UI state fix), and emits the 4-line Diagnosis Card.

### Trace 3: Live-App Production Bug With Uncommitted Local Feature Work

- **Context**: User pastes a Sentry alert (`NullPointerException` on checkout coupon validation) while the local branch holds `3` uncommitted files for an unfinished loyalty feature and an unconfirmed `ready-2026-12-16` tag sits ahead of `live-2026-12-10`.
- **Naive Fix Hazard**: Editing directly on the working branch mixes the coupon hotfix into unshipped loyalty commits or drops uncommitted local work during checkout.
- **Guardrail Enforcement**: `/flow-debug` loads `cold-paths.md` §3, warns `"never confirmed live; say *it's live* if it went out"`, flags **`Live-App Bug`** with an explain-only host rollback tip, saves dirty local work into `refs/flow/before/flow-debug-...`, asks **"Is this still what's live?"**, cuts `hotfix/20261218-0015` from `live-2026-12-10`, commits the fix-only patch under `scripts/save-guard.sh`, cherry-picks it back onto the working branch *before* restoring dirty work, and tags `live-2026-12-18` + `liveUsers: true` lesson card once confirmed `"it's live"`.

### Trace 4: Attempt 2 Verification Failure -> Path-Scoped `Revert & stop`

- **Context**: User had pre-existing uncommitted edits in `src/utils/dateParser.ts` and clicks `Apply fix` for a timezone bug in `src/services/scheduler.ts`.
- **Blind Revert Hazard**: Running blanket `git restore --source -- .` or `git checkout -- .` after a failed Attempt 2 would destroy the user's unrelated edits in `dateParser.ts`.
- **Guardrail Enforcement**: After writing a failing `scheduler.test.ts` (`refs/flow/tests-red/...`) and failing Attempt 2 verification (`TZ=UTC` edge case still red), `/flow-debug` stops editing, loads `cold-paths.md` §2A, shows exact failure output, and calls `ask_question`. On `Revert & stop`, it confirms `HEAD` has not moved, takes a safety snapshot, runs `git reset -q`, removes only agent-created `scheduler.test.ts` (`git clean -f -- ...`), restores only `scheduler.ts` (`git checkout refs/flow/before/<id> -- ...`), and leaves `src/utils/dateParser.ts` untouched.

---

## 7. Supporting vs. Contradicting External Evidence

| Axis | Stance | Primary Source | Author & Date | Empirical Finding | /flow-* Architectural Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Structured Symbol & Anchor Fault Localization vs. Flat-File Wandering | Supporting | [AutoCodeRover: Autonomous Program Improvement](https://arxiv.org/abs/2404.05427) | Yuntong Zhang, Haifeng Ruan, Zhiyu Fan & Abhik Roychoudhury, NUS / ACM ISSTA 2024 (Apr 2024) | Replacing flat-file repository browsing with structured AST/symbol search and fault-localized context retrieval resolved SWE-bench-lite issues in an average of ~4 minutes at ~$0.43 USD per task, matching or outperforming open-ended shell-wandering agents at a fraction of latency and token cost. | `/flow-debug` enforces **Anchor-First Startup Routing** (`SKILL.md` §1 Path A, `DBG-REQ-02`..`03`) with a strict `<= 4` targeted read/grep cap—jumping straight to `file:line`, symbol/test anchors, or `SCR-xxx` map entries while banning recursive directory scans and unprompted `README.md` / `docs/specs/` reads. |
| Fail-to-Pass ("Prove-It") Bug Reproduction Before Patching | Supporting | [SWT-Bench: Testing and Validating Real-World Bug-Fixes with Code Agents](https://arxiv.org/abs/2406.12952) | Niels Mündler, Mark Niklas Müller, Jingxuan He & Martin Vechev, ETH Zurich / NeurIPS 2024 (Jun 2024) | Across real-world GitHub bug reports, prompting code agents to formalize an issue into an executable Fail-to-Pass (`F -> P`) reproducing unit test and filtering candidate code patches against that reproduction test **doubled the precision** of SWE-agent patch proposals. | `/flow-debug` §4.1 (`DBG-REQ-06`) and `flow-spec-check/rules/AGENTS.md` Rule #3 enforce **Smart-Tiered Prove-It Verification**: testable logic, state, and data bugs must first produce an observed failing regression test (`refs/flow/tests-red/<id>`) before any production code edit is applied. |
| Trajectory Length Bloating, Edit Collapse & Trial-and-Error Loops | Supporting | [Understanding Code Agent Behaviour: An Empirical Study of Success and Failure Trajectories](https://arxiv.org/abs/2511.00197) | Oorja Majgaonkar, Zhiwei Fei, Xiang Li, Federica Sarro & He Ye, University College London (Oct 2025) | Empirical trace analysis of OpenHands, SWE-agent, and Prometheus on SWE-bench showed `72%–81%` of failed trajectories still localized the right files, yet failed runs ballooned in step count and collapsed in repetitive trial-and-error loops and imprecise multi-file edits rather than initial localization. | Directly motivates pairing `<= 4`-read localization with `/flow-debug`'s **Hard Escalation Gate** (`SKILL.md` §2: auto-handoff to `/flow-research-resolve` on `3+` prod files, Shared Front Doors, `2+` competing hypotheses, or Risk zones) and its **2-Attempt Circuit Breaker** (`SKILL.md` §4.3) that halts editing after Attempt 2. |
| Compute-Normalized Limits of Autonomous LLM Self-Repair Loops | Contradicting / Nuance | [Is Self-Repair a Silver Bullet for Code Generation?](https://arxiv.org/abs/2306.09896) | Theo X. Olausson, Jeevana Priya Inala, Chenglong Wang, Jianfeng Gao & Armando Solar-Lezama, MIT & Microsoft Research / ICLR 2024 (Jun 2023 / ICLR 2024) | Under token-normalized budgets (`pass@t`), iterative LLM self-repair yields modest or zero gains on non-trivial bugs due to a feedback bottleneck—models struggle to diagnose *why* their own patch failed—whereas external critique from a stronger model or human programmer produces substantial repair gains. | Explains why `/flow-debug` rejects open-ended retry loops and caps `Low`/`Medium`-effort repair at **2 total attempts**: human confirmation sits in front via the **4-Line Diagnosis Card** (`More to discuss`), Attempt 2 failure escalates to full-trace `/flow-research-resolve`, and Risk-zone diffs trigger zero-history Mode 3 Doubt Diff. |
| Narrow Test Overfitting & Behavioral Divergence in "Passing" Patches | Contradicting / Nuance | [Are "Solved Issues" in SWE-bench Really Solved Correctly? An Empirical Study](https://arxiv.org/abs/2503.15223) | You Wang, Michael Pradel & Zhongxin Liu, Zhejiang University & University of Stuttgart (Mar 2025 / ICSE 2026) | Auditing agent patches marked "solved" on SWE-bench Verified revealed `7.8%` failed the broader developer test suite outside the target test and `29.6%` showed behavioral divergence (`PatchDiff`) from human ground-truth fixes, inflating reported resolution rates by `6.2–6.4` percentage points via narrow test overfitting. | Treats a passing repro test as necessary but insufficient: `/flow-debug` runs the pre-edit **Front-Door & Bypass Check** (`Section 1, Path A, step 3`) to block local band-aid bypasses, runs the full relevant suite + AST boundary linters, runs `reliability-loop.md` § Cheat scan (`refs/flow/tests-red/<id>` diff + suppressions), and enforces `test-quality.md`. |
| Shell-Mutation Blind Spots in Session Undo vs. Git Worktree & Hotfix Isolation | Contradicting / Nuance | [Claude Code Docs: Checkpointing](https://code.claude.com/docs/en/checkpointing) | Anthropic Engineering (Sep 2025, updated 2026) | Built-in agent session checkpointing (`/rewind`) tracks only direct file-editing tool calls—missing files mutated, moved, or deleted solely via Bash/shell commands (`rm`, `mv`, `cp`, redirects, `sed -i`, codegen) and expiring after ~30 days—making session undo no substitute for Git version control or release-branch isolation. | `/flow-debug` takes an off-index full-worktree Git tree commit (`refs/flow/before/<id>` via temporary `GIT_INDEX_FILE` + `.git/flow-backup/<id>/`) paired with path-scoped `Revert & stop` preserving user edits, discloses no-Git hunk-undo limits upfront, and isolates live production bugs onto `hotfix/<YYYYMMDD-HHMM>` cut strictly from the confirmed `live-*` commit. |

---

## 8. Practical Break-Even Matrix: When `/flow-debug` Ceremony Loses vs. Wins

| Project / Task Profile | Pure Vibe / Without Skill | Lightweight / Fast-Path | Full Skill Workflow | Recommended Choice |
| :--- | :--- | :--- | :--- | :--- |
| **Obvious 1-line syntax typo, copy/CSS tweak, or `< 1`-day scratch script (`< 200` LOC)** | Fastest; immediate 1-line edit with zero card or snapshot latency on disposable code. | Layer 1 `Small & Safe` carve-out **Wins** on real repos: skips plan/card ceremony on non-logic `<= 2`-file tweaks while keeping silent `BeforeSnapshot` and `save-guard.sh`. | `/flow-debug`'s 4-line Diagnosis Card + `Apply fix` pause adds an extra confirmation turn for a trivial non-logic typo. | **Pure Vibe (throwaway script) or Layer 1 `Small & Safe` (real repo non-logic typo)** — reserve `/flow-debug` for real errors, broken builds, or logic/runtime defects. |
| **Concrete stack trace, compiler/lint failure, or failing unit test citing `file:line` (`<= 2` non-Front-Door prod files)** | Risks impulsive patch-first churn, `@ts-ignore` suppressions, or silent Shared Front-Door bypasses without a regression test. | **`/flow-debug` Path A + `Low`/`Medium` Effort Wins**: `<= 4` Anchor-First reads (skipping `README.md` & `docs/specs/`), `Section 1, Path A, step 3` bypass check, 4-line Diagnosis Card, Prove-It test, and 2-attempt breaker. | Full `/flow-research-resolve` (4-layer architecture trace + Mermaid board + 2–3 options + `implementation_plan.md`) wastes startup quota and latency on a localized `1–2` file bug. | **Lightweight / Fast-Path (`/flow-debug` Path A)** — purpose-built sweet spot cutting turn-1 overhead while preserving Floor Guard and Prove-It discipline. |
| **Silent UI or runtime regression on attached browser tab or Android/Flutter device (`<= 2` screen/state files)** | Agent guesses blindly across directories or runs unbounded streaming `adb logcat` that hangs or floods token context. | **`/flow-debug` Path B Wins**: runs `1` non-blocking `<= 5s` live probe (`chrome-devtools` `<= 50` errors or `adb logcat -d -t 80 *:W` with PII/token redaction), pivoting to Path A on match or `PROJECT_MAP.md` (`SCR-xxx`). | Escalating immediately to `/flow-research-resolve` before checking live logs or `SCR-xxx` mapping forfeits sub-minute triage when a concrete exception sits in logs. | **Full Skill Workflow (`/flow-debug` Path B -> Diagnosis Card)** — bounded live probe + Map-Then-Jump isolates silent UI failures safely without context bloat. |
| **Urgent live-production bug via user or redacted host/Sentry log with uncommitted local feature work** | Dangerous; fixing directly on a dirty branch ships half-baked feature code to production or clobbers local work on rollback. | Standard Path A fix without `cold-paths.md` §3 mixes the hotfix commit into unshipped trunk checkpoints. | **`/flow-debug` Live-App `hotfix/*` Workflow Wins**: surfaces host rollback tip, snapshots dirty work (`BeforeSnapshot`), verifies exact `live-*` tag (`"Is this still what's live?"`), isolates fix on `hotfix/<YYYYMMDD-HHMM>`, and cherry-picks back first. | **Full Skill Workflow (`/flow-debug` + `cold-paths.md` §3 Hotfix Path)** — prevents unshipped code leakage into production and tags `liveUsers: true` lessons. |
| **Multi-layer bug (`3+` prod files), Shared Front-Door mutation, `2+` hypotheses after 4 reads, or auth/schema/`firestore.rules` defect** | High probability of multi-file thrashing loops (`arXiv:2511.00197`), band-aid boolean flags violating Laws 1–3, or security regressions. | Insufficient; `/flow-debug`'s 4-line card and 2-attempt cap intentionally refuse `3+`-file, Front-Door, ambiguous, or Risk-zone edits. | **`/flow-debug` Section 2 Hard Escalation -> `/flow-research-resolve` Wins**: halts before any edit, hands off verified `file:line` anchors (`cold-paths.md` §2B), and transitions to full 4-layer read-only investigation and `implementation_plan.md`. | **Escalate to `/flow-research-resolve`** — use `/flow-debug` as a bounded 4-read front-end filter when uncertain, then let Section 2 hand off cleanly. |

---

## Upstream Attribution & Credits

- **Addy Osmani Agent Skills** — [`https://github.com/addyosmani/agent-skills`](https://github.com/addyosmani/agent-skills) *(MIT)*: Execution Floor Guard, Evidence-Before-Done, Prove-It test-first bug reproduction, and Stop-the-Line verification discipline adapted into `/flow-debug` §4.
- **Obra Superpowers** — [`https://github.com/obra/superpowers`](https://github.com/obra/superpowers) *(MIT)*: Trigger-only `SKILL.md` frontmatter description, bounded root-cause-before-edit debugging discipline (circuit-breaker stop vs. thrashing), `"Name the Break"` test-quality enforcement (`test-quality.md`), and anti-sycophancy rigor.
