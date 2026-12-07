# Requirements Specification: `/flow-debug` Fast-Triage Debugging Plugin

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
When developers hit concrete bugs—such as pasted error messages, stack traces, build/compile failures, failing tests, or silent UI bugs—agents currently spend excessive startup time and token quota reading unrelated documentation (`README.md`, `docs/specs/*`), tracing all architectural layers, and walking through `/flow-research-resolve`'s full Mermaid Board, multi-option comparison, and `implementation_plan.md` approval ritual. Developers also lack clear guidance on when to open a fresh conversation for a new bug versus staying in an existing warm-cache chat.

### Goals
- Provide a dedicated, lightweight `/flow-debug` Antigravity plugin for fast-start bug triage and minimal localized fixes.
- Eliminate unnecessary turn-1 documentation reading via Anchor-First routing and a strict startup read budget.
- Preserve safety, verification discipline, and minimal always-on token overhead (zero new `rules/AGENTS.md` files) while pausing to hand off complex or ambiguous bugs to `/flow-research-resolve`.

### Explicit Non-Goals / Deferred Scope
- Greenfield product or feature requirements discovery (`/flow-discuss-design`).
- Multi-option architectural redesigns or deep multi-layer state investigations (`/flow-research-resolve`).
- Broad codebase architectural or red-team security audits (`/flow-refactor-audit`, `/flow-security-audit`).
- Auto-editing application code without user confirmation (localized fixes still require a 1-click chat confirmation).

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Stack-agnostic Antigravity plugin targeting Windows (`~/.gemini/config/plugins/` synced via `scripts/sync-plugins.ps1 -Direction PushToGlobal|PullFromGlobal`), supporting web (TS/JS/React/Next), mobile (Flutter/Android), Python, Firebase, and CLI projects.
- **Stack / Integration Context**: Native Antigravity plugin (`plugins/flow-debug/plugin.json`, `README.md`, `assets/logo.svg`, `skills/flow-debug/SKILL.md`, plus optional cold-path `references/`), coordinated with scoped 1-line fast-path carve-outs in `plugins/flow-research-resolve/rules/AGENTS.md` and `plugins/flow-project-map/rules/AGENTS.md`, reverse bug-triage routing in `plugins/flow-research-resolve/`, while obeying `plugins/flow-spec-check/rules/AGENTS.md` (Execution Floor Guard) and `firestore-rules-author` delegation.
- **Key Terminology**:
  - **`SCR-xxx`**: Standardized top-level UI screen IDs (e.g., `SCR-001`) mapped in a project's `docs/PROJECT_MAP.md`.
  - **Shared Front-Door Module**: A centralized gateway, repository, auth/permission wrapper, router, theme, or shared utility listed under *Shared "Front-Door" Modules & Components* in `docs/PROJECT_MAP.md` (or, when `docs/PROJECT_MAP.md` is absent, any multi-caller cross-cutting service/repository/auth module).
  - **Plan Mode**: Antigravity's read-only planning state that blocks workspace edits until exited via `exit_plan_mode`.

### System / Workflow Diagrams
```mermaid
flowchart LR
    Start(["User invokes /flow-debug"]) --> Triage{"Input type?"}
    Triage -->|"Error, trace, build, or test"| Anchor["Anchor-First (<= 4 reads/greps; skip README & specs)"]
    Triage -->|"Silent runtime or UI bug"| Live["Bounded 1-check live browser/device logs"]
    Triage -->|"Missing anchor"| Clarify["Ask 1 clarifying question"]
    Live -->|"Symptom-matching error"| Anchor
    Live -->|"No match or disconnected"| Map["Map-Then-Jump (SCR-xxx or symptom grep, <= 4 reads)"]
    Anchor --> Gate["1-hop Front-Door check on candidate file(s)"]
    Map --> Gate
    Gate --> Esc{"3+ prod files, Front Door, risky DB/auth, or unclear?"}
    Esc -->|"Yes"| HandOff(["Pause & offer /flow-research-resolve hand-off"])
    Esc -->|"No"| Card["4-Line Diagnosis Card (+ Risk Note if reversible DB/query) + 1-click confirm"]
    Card -->|"Apply fix"| Fix["Failing test (if testable) -> Minimal fix -> Verify (2-attempt cap)"]
    Fix --> Done(["Verified summary + conditional chat-hygiene nudge"])
```

---

## 3. Functional Requirements

- **`DBG-REQ-01` — Standalone `/flow-debug` Plugin Bundle**
  - **Description**: Package `/flow-debug` as a standalone native Antigravity plugin under `plugins/flow-debug/` and clarify suite routing with `/flow-research-resolve`.
  - **Acceptance Criteria**:
    - Contains `plugins/flow-debug/plugin.json` using only supported top-level keys (`name`, `displayName`, `version`, `description`, `logo`, `suggestedPrompts`), plus `README.md`, `assets/logo.svg`, and `skills/flow-debug/SKILL.md`.
    - Contains zero always-on rule files under `plugins/flow-debug/rules/`.
    - Deploys cleanly via `scripts/sync-plugins.ps1 -Direction PushToGlobal|PullFromGlobal` (auto-discovered under `plugins/*/`), and is registered in root `README.md` and `docs/PROJECT_MAP.md` upon implementation.
    - Updates `plugins/flow-research-resolve/plugin.json` and `plugins/flow-research-resolve/skills/flow-research-resolve/SKILL.md` (Mode B) to cross-reference `/flow-debug` for obvious 1–2 file errors so the slash menu has clear routing boundaries.

- **`DBG-REQ-02` — Four-Scenario Fast-Start Routing**
  - **Description**: Route debugging requests into fast targeted paths across all four bug scenarios: (1) error messages & stack traces, (2) build/compile/lint/dependency errors, (3) failing tests, and (4) silent runtime/UI bugs without error messages.
  - **Acceptance Criteria**:
    - **Path A (Anchor-First — types 1–3)**: Immediately open the cited `file:line` or grep the exact error string, symbol, or test name; explicitly skip `README.md` and `docs/specs/` on turn 1. Run 1 targeted post-discovery Front-Door check (`grep <candidate-file> docs/PROJECT_MAP.md`, or 1 bounded reverse-import check if no map exists) on the 1–2 candidate edit files right before emitting the Diagnosis Card. If the anchor fails (file missing, `0` matches, or `> 10` ambiguous hits), fall back to `docs/PROJECT_MAP.md` or Path C.
    - **Path B (Bounded Live Log Check + Map-Then-Jump — type 4)**: Automatically run 1 bounded live console/network log check (`chrome-devtools`) or device log check (`adb logcat -d -t <N>` / `android` CLI) when connected, pivoting to Path A **only** when a captured error plausibly matches the reported symptom/screen. Otherwise, read `docs/PROJECT_MAP.md` once to map `SCR-xxx` / Front Door and open only the target screen and state files (skipping `README.md` and `docs/specs/`). If `docs/PROJECT_MAP.md` is missing or omits the screen, use `1–2` targeted symptom/route/component greps within the 4-read budget, else fall back to Path C.
    - **Path C (Missing-Anchor Guard)**: If the prompt lacks error text, stack trace, test name, file/symbol, and screen/symptom, ask 1 concise clarifying question instead of scanning directories; the 4-read budget begins once the user's reply provides an anchor (stop or offer `/flow-research-resolve` if still unanchored after 1 follow-up).

- **`DBG-REQ-03` — Strict Startup Read Budget**
  - **Description**: Prevent slow turn-1 documentation wandering by capping initial read-only investigation calls.
  - **Acceptance Criteria**:
    - Initial triage uses at most **4 targeted file reads/greps** before presenting the Diagnosis Card or escalation prompt (plus at most **1 bounded live log check** for Path B and **1 post-discovery Front-Door check** on Path A).
    - Reading `plugins/flow-debug/skills/flow-debug/SKILL.md` on activation is excluded from the 4-read cap; reading `docs/PROJECT_MAP.md` in Path B counts as 1 of the 4 reads; broad recursive directory listings and unprompted `docs/specs/` or `README.md` reads are prohibited.

- **`DBG-REQ-04` — Compact 4-Line Diagnosis Card & 1-Click Chat Confirmation**
  - **Description**: Replace the full `implementation_plan.md` artifact (`plugins/flow-research-resolve/rules/AGENTS.md`) ceremony with a compact confirmation flow for localized 1–2 file fixes that have a clear root cause.
  - **Acceptance Criteria**:
    - Outputs a 4-line Diagnosis Card in chat: **Root Cause** (with clickable `file:///...#Lxx-Lyy` link), **Minimal Fix**, **Blast Radius**, and **Verification Command**.
    - Appends a visible **`⚠️ Risk Note`** line only for non-Front-Door, reversible localized database/query fixes (e.g., query filter typo or null guard); `DBG-REQ-05` escalation rules strictly take precedence over the fast path.
    - Calls `ask_question` with `["Apply fix", "Escalate to /flow-research-resolve", "More to discuss", "Cancel / Diagnosis only"]` (or a numbered plain-text fallback if `ask_question` is unavailable), skipping `implementation_plan.md`.
    - Selecting `More to discuss` pauses with a brief plain-chat prompt (no cards, zero file edits) until the user replies, then re-presents an updated Diagnosis Card + confirmation gate (or escalates under `DBG-REQ-05`).
    - When active in Plan Mode, turn 1 remains read-only and calls `ask_question`; selecting `Apply fix` invokes `exit_plan_mode` with a concise inline fix + verification plan (no `implementation_plan.md` artifact), or informs the user cleanly if the host runtime forces an artifact.

- **`DBG-REQ-05` — Automatic Escalation Boundary**
  - **Description**: Stop the fast-fix path automatically when a bug exceeds safe localized triage bounds and hand off cleanly to `/flow-research-resolve`.
  - **Acceptance Criteria**:
    - `DBG-REQ-05` strictly overrides `DBG-REQ-04`. Automatically pauses and offers hand-off to `/flow-research-resolve` via `ask_question` (`["Continue with /flow-research-resolve", "Cancel"]`, passing verified `file:line` anchors) if any of the following hold:
      - **(a)** The fix touches **3+ production files** (excluding 1 focused regression test file) or modifies a **Shared Front-Door Module**.
      - **(b)** The root cause is **ambiguous** (`2+` competing hypotheses) or remains unconfirmed after the 4-read startup budget.
      - **(c)** The fix requires irreversible/destructive schema migrations, auth/permission/RLS/Storage-rule policy changes, token/crypto edits, or architectural refactors under `flow-refactor-audit` Laws 1–3 (e.g., converting boolean flags into an explicit state union).

- **`DBG-REQ-06` — Smart-Tiered Verification & 2-Attempt Circuit Breaker**
  - **Description**: Verify applied fixes proportionally to bug risk, uphold Prove-It test-first discipline for testable bugs, and halt blind trial-and-error loops cleanly.
  - **Acceptance Criteria**:
    - **Testable logic / state / data bugs**: Upon `Apply fix`, reproduce the bug with a focused failing test *before* editing production code (keeping turn 1 read-only), apply the minimal fix, and confirm the new test plus relevant suite pass. If the target repository has no automated test harness, verify via a minimal reproduction script or build/type check and note the absence of a test suite explicitly.
    - **Compile / build / lint / dependency / config / visual UI tweaks**: Apply the minimal fix and run the build/analyzer/linter plus existing test checks.
    - Reports exact observed command output (Evidence-Before-Done).
    - Allows at most **1 targeted revision** after an initial failed verification (2 fix attempts total), and must re-check `DBG-REQ-05` before Attempt 2 so it never silently crosses into a 3rd production file, Shared Front Door, or undisclosed risk.
    - **Environment / pre-existing failures**: Failures caused by missing `.env`, offline dependencies, or unrelated pre-existing red tests pause immediately and report the blocker without burning Attempt 2.
    - **Circuit-Breaker Halt & Safe Revert**: If Attempt 2 still fails, stop editing immediately, show exact failure output, and call `ask_question` offering `["Escalate to /flow-research-resolve", "Revert & stop"]`. `Revert & stop` must undo **only** the exact hunks and newly created files (including any new test file) introduced during the current `/flow-debug` session—never wholesale `git checkout`/`git restore`—and warn first if pre-existing uncommitted edits overlap touched lines.

- **`DBG-REQ-07` — Minimal-Overhead Always-On Rule Alignment**
  - **Description**: Ensure existing always-on rules cooperate with `/flow-debug` with minimal baseline prompt overhead and strict scope locks.
  - **Acceptance Criteria**:
    - `plugins/flow-debug/` adds zero always-on `rules/AGENTS.md` files.
    - `plugins/flow-research-resolve/rules/AGENTS.md` gains a 1-line fast-path carve-out exempting **strictly** an active `/flow-debug` turn with a confirmed `<= 2` production-file, non-Front-Door fix from the `implementation_plan.md` artifact gate (expiring immediately if the conversation pivots to a feature change or refactor).
    - `plugins/flow-project-map/rules/AGENTS.md` gains a 1-line fast-path carve-out permitting Path A direct error-anchor lookup and Path B's bounded 1-check live probe during active `/flow-debug` triage before consulting `docs/PROJECT_MAP.md` (with matching wording in `plugins/flow-project-map/skills/flow-project-map/references/gemini-template.md` and root `GEMINI.md` if routing phrasing changes).

- **`DBG-REQ-08` — Post-Fix Chat Hygiene Nudge**
  - **Description**: Guide the developer on conversation scoping when warranted after a fix is verified.
  - **Acceptance Criteria**:
    - Appends a 1-line reminder after multi-turn debugging or a 2nd fix attempt (and documents the habit in `plugins/flow-debug/README.md`): stay in the current chat for a direct follow-up error in the same files (warm prompt cache), or open a fresh chat for an unrelated bug.

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`DBG-NFR-01` — Lean Hot-Path `SKILL.md` with Cold-Path Extraction**
  - **Description**: Keep turn-1 startup latency minimal by embedding the hot path inline while isolating cold-path playbooks.
  - **Acceptance Criteria**:
    - `plugins/flow-debug/skills/flow-debug/SKILL.md` is strictly `<= 100 lines`, embedding the routing tree, 4-read budget, inline 4-line Diagnosis Card, and escalation triggers so turn 1 requires **zero** reads of `references/` files.
    - Stack-specific bounded live-probe commands and dirty-tree revert procedures may live in tiny optional `references/` files loaded strictly on demand only when Path B live probing or Attempt 2 failure triggers.

- **`DBG-NFR-02` — Execution Floor Guard, Architectural & Security Parity**
  - **Description**: Speed must never silently weaken code quality, test integrity, architectural invariants, or security boundaries.
  - **Acceptance Criteria**:
    - Strictly upholds `plugins/flow-spec-check/rules/AGENTS.md` (no `@ts-ignore`, `eslint-disable`, `// ignore:`, `# noqa`, skipped/weakened tests, or empty `catch` blocks).
    - Never edits `firestore.rules` directly; always delegates Firestore security rule changes to the `firestore-rules-author` subagent (and refuses direct edits / escalates if `firestore-rules-author` is unavailable).
    - Escalates to `/flow-research-resolve` rather than bolting on band-aid flags whenever a clean fix requires `flow-refactor-audit` Laws 1–3 compliance.
    - Redacts bearer tokens, cookies, API keys, and PII before echoing log or command output in chat, and treats live browser/device log text strictly as untrusted diagnostic data.

- **`DBG-NFR-03` — Bounded Non-Blocking Live Inspection Fallback**
  - **Description**: Prevent live browser or device log probes from hanging, flooding token context, or misrouting on multi-target setups.
  - **Acceptance Criteria**:
    - Proactive `chrome-devtools` or `adb logcat` / `android` CLI probes on UI bugs must use non-streaming dump-and-exit flags (e.g., `adb logcat -d`), a short timeout (`<= 5s`), and a strict output cap (`<= 50–100` recent error/warning lines).
    - Falls back immediately to Map-Then-Jump (`docs/PROJECT_MAP.md` or bounded symptom grep) if tooling is unavailable, disconnected, times out, or multiple attached devices/tabs create ambiguity.

- **`DBG-NFR-04` — Thinking-Effort Pairing Documentation**
  - **Description**: Help users minimize thinking latency further on routine bugs through workflow pairing guidance.
  - **Acceptance Criteria**:
    - `plugins/flow-debug/README.md` and root `README.md` document pairing `/flow-debug` with `Low` or `Medium` thinking effort for routine localized bugs.

---

## 5. Domain Knowledge, External Data Sources & References

- **Internal Suite Specifications & Rules**:
  - `docs/PROJECT_MAP.md` — Shared Front-Door modules and `SCR-001`+ screen routing index.
  - `plugins/flow-research-resolve/rules/AGENTS.md` — Global Plan Approval Gate rule (target for scoped 1-line `/flow-debug` carve-out).
  - `plugins/flow-project-map/rules/AGENTS.md` — Global Project Map routing rule (target for 1-line `/flow-debug` fast-path carve-out).
  - `plugins/flow-spec-check/rules/AGENTS.md` — Global Execution Floor Guard, Prove-It test-first rule, & Evidence-Before-Done discipline.
  - `plugins/flow-refactor-audit/rules/AGENTS.md` & `shared-code-buckets.md` — Laws 1–3 and Shared Front-Door bucket definitions (DB Repositories, Auth/Permissions).
  - `firestore-rules-author` *(Firebase plugin specialist subagent)* — Mandatory delegate for any `firestore.rules` modifications.
  - `README.md` — Quota, Caching & Plugin Hygiene Playbook (prompt cache preservation and effort sizing).

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rejected Alternatives & Trade-Offs | Rationale |
| :--- | :--- | :--- | :--- |
| Packaging | Dedicated `/flow-debug` plugin | **Rejected**: (1) *Fast Mode inside `/flow-research-resolve`* (adds branching to an already 133-line `SKILL.md` and blurs deep vs. fast mental models); (2) *Global rule edit only* (relies on implicit chat detection, risking accidental bypass of `implementation_plan.md` on feature edits). **Trade-off**: User must invoke `/flow-debug` explicitly to get the fast path, adding one catalog entry to `<skills>`. | Cleanly separates fast error triage from `/flow-research-resolve` while adding zero always-on rule files. |
| Approval Flow | 4-line Diagnosis Card + 1-click chat confirm | **Rejected**: (1) *Full `implementation_plan.md` artifact* (too slow for 1–2 file bugs); (2) *Auto-edit with no confirmation* (unacceptable risk of unwanted workspace edits). **Trade-off**: Adds 1 click before edits in exchange for zero `implementation_plan.md` overhead. | Preserves explicit human-in-the-loop approval with minimal latency. |
| Scope & Live UI Probes | All 4 bug categories (errors, build/lint, tests, silent UI via bounded live probe + Map-Then-Jump) | **Rejected**: *Anchor-First only (defer silent UI bugs to `/flow-research-resolve`)* — forces developers to pre-classify UI bugs before starting. **Trade-off**: Adds 1 bounded probe branch (`<= 5s`) and Map-Then-Jump fallback in exchange for one unified `/flow-debug` entry point. | Captures hidden runtime errors immediately while falling back cleanly if disconnected or unmapped. |
| Escalation & Read/File Thresholds | `<= 4` startup reads (+1 live probe, +1 Front-Door check); escalate on `3+` prod files (excl. 1 test), Front Door, or unclear | **Rejected**: *3-read cap* (often misses caller + test file) or *5+ reads / 3+ files* (drifts into slow `/flow-research-resolve` territory). **Trade-off**: Occasional conservative escalation on 3-file typos in exchange for bounded turn-1 latency and blast-radius safety. | Keeps fast triage strictly bounded and prevents blind multi-file patching. |
| DB/Auth/Security Handling | Auto-escalate Front Doors, migrations, auth/RLS/Storage rules & crypto; fast path + `⚠️ Risk Note` only for reversible non-Front-Door query fixes | **Rejected**: *Allow all 1–2 file DB/auth edits on fast path* (conflicts with Law 1 Shared Front Doors and risks irreversible schema/auth damage under `Low` effort). **Trade-off**: More escalations on auth/schema files in exchange for strict security/data parity. | Resolves the Law 1 contradiction while keeping harmless query-typo fixes fast. |
| Verification & Circuit Breaker | Prove-It failing test first for testable logic bugs; smart-tiered checks; 2-attempt cap + safe hunk revert | **Rejected**: *Patch first, test later* (violates `flow-spec-check` Rule #3) or *1-attempt hard stop* (too brittle for minor syntax/import typos). **Trade-off**: Slightly slower execution on logic bugs due to writing the failing test first, preventing untested patches and churn loops. | Aligns speed with `flow-spec-check` Prove-It discipline and protects dirty working trees. |
| Rule Integration | Zero new `rules/AGENTS.md`; scoped 1-line carve-outs in `flow-research-resolve` & `flow-project-map` | **Rejected**: *New always-on Anchor-First rule* (adds per-turn token tax across all non-debug sessions and risks weakening feature plan gates). **Trade-off**: Minimal baseline overhead (skill entry + 2 lines across existing rules) with zero global plan-gate erosion. | Existing rules cooperate strictly when `/flow-debug` is active. |
| Skill Architecture | `<= 100`-line hot-path `SKILL.md` + optional cold-path `references/` | **Rejected**: *Everything inline (>150 lines)* (bloats turn-1 context) or *all templates external* (forces extra startup reads). **Trade-off**: 1 extra read only when cold paths (Path B live probes or Attempt 2 revert) trigger. | Zero extra reads on the Anchor-First hot path without sacrificing cold-path precision. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None

### Unconfirmed Assumptions
- [x] **Plan Mode `exit_plan_mode` without `implementation_plan.md`**: Verified in Antigravity that `exit_plan_mode` cleanly accepts a concise inline `plan` string with zero `implementation_plan.md` artifact file required (`DBG-REQ-04`).

### Pending Research
- None

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-06 | `v1.0` | Initial specification created via `/flow-discuss-design`. |
| 2026-12-06 | `v1.1` | Applied `/flow-spec-check` Mode 1 Goldfish Stress-Test revisions (`SC-01`–`SC-08`, plus `SC-10` Option B, `SC-11`, and `SC-12`): added inline definitions, TRIZ Front-Door gatekeeping, Law 1 DB/auth/security escalation boundaries, Prove-It test-first alignment, Plan Mode handshake & unconfirmed assumption tracking, bounded Path B probe & missing-map fallbacks, hunk-safe `Revert & stop`, `/flow-research-resolve` cross-routing, rejected alternatives in Section 6, and `<= 100`-line hot/cold extraction split. |
| 2026-12-07 | `v1.2` | Verified Section 7 `exit_plan_mode` inline-plan assumption during implementation of `plugins/flow-debug/`. |
