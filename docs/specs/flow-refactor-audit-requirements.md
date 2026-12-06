# Requirements Specification: `flow-refactor-audit` (`/flow-refactor-audit`)

## 1. Problem Statement, Purpose & Scope

### Problem Statement
Rapid AI-assisted prototyping accelerates feature delivery, but over multiple features and design pivots codebases accumulate implicit boolean state machines, duplicated UI/service plumbing bypassing shared Front Doors, unguarded async race conditions, schema/security drift between client rules and backend functions, and oversized monolith files. Without a structured, evidence-based audit and test-gated refactoring workflow, codebases either suffer recurring regressions or undergo risky speculative rewrites.

### Purpose
`flow-refactor-audit` is a stack-agnostic, 17-lens architectural and health-auditing plugin triggered via `/flow-refactor-audit`. It combines a **Universal Core (17 lenses)** for any programming language and storage structure (SQL, NoSQL/Firestore, Local Files/APIs) with **Auto-Detected Stack Overlays** (Android/Flutter/SQLite and Web/React/Firestore), executing a **100% read-only assessment first** via **4 parallel specialist subagents**, presenting a plain-English `refactor_audit_report.md` artifact, and executing user-approved phased refactoring gated by Git restore tags, characterization tests, and `docs/PROJECT_MAP.md` / `GEMINI.md` registry synchronization.

### Explicit Non-Goals
- **No Unapproved Code Modifications During Assessment**: Steps 0–2 are strictly read-only.
- **No Speculative Aesthetic Rewrites**: Never rewrites working code solely for style without a verified defect, probable risk, or shared-front-door consolidation purpose.

---

## 2. End-to-End Workflow

```mermaid
flowchart TD
    Start(["User invokes /flow-refactor-audit"]) --> Step0["Step 0: Discover Stack, Storage, docs/PROJECT_MAP.md / GEMINI.md,\ndocs/audit-history.md & Audit Mode\n(Module Lock-In | Pit-Stop | Deep Overhaul)"]
    Step0 --> Step1["Step 1: Non-Mutating Baseline Diagnostics\n(git status, >400 LOC early-warning scan, static analyzer, baseline tests)\n+ Specialist Read-Only Subagents (17 Lenses)"]
    Step1 --> Step2["Step 2: Write Plain-English refactor_audit_report.md\n& ask_question for User Scope Selection\n(Full Phased Refactor | P0/P1 Only | Report Only | More to discuss)"]
    Step2 --> Scope{"User Scope Choice"}
    Scope -- "More to discuss" --> Pause["Pause quietly with brief plain-chat prompt\n(no cards, zero edits/plan); wait for user reply"]
    Pause -- "Discuss & return to scope gate" --> Step2
    Pause -- "Exit / Cancel" --> Cancelled(["Audit closed — report only"])
    Scope -- "Audit Report Only" --> RecordOnly["Record any accepted deferrals in docs/audit-history.md\n(Zero source code changes)"]
    Scope -- "Full or P0/P1 Refactor" --> Step3["Step 3: Draft Phased implementation_plan.md\n(shared_core -> app; Phase 1 Tests & P0/P1 -> Phase 2 Structure)\n+ neutral ask_question (Approve / More to discuss; quiet pause if discussed)"]
    Step3 -- "Approve" --> Step4["Step 4: Create post-approval git tag pre-refactor-YYYYMMDD*\n-> Test-Gated Execution (0 analyzer warnings + green tests)\n-> Sync docs/PROJECT_MAP.md / GEMINI.md & Append docs/audit-history.md"]
```

---

## 3. Functional Requirements

### `REQ-01` — Plugin Identity & `/flow-*` Suite Naming (`/flow-refactor-audit`)
- **Description**: Package the capability as an Antigravity plugin named `flow-refactor-audit` with primary skill `skills/flow-refactor-audit/SKILL.md`.
- **Acceptance Criteria**:
  - Installed globally at `C:\Users\User1\.gemini\config\plugins\flow-refactor-audit\` and maintained in the `Gemini-Skills` Git repository (`plugins/flow-refactor-audit/`).
  - `plugin.json` sets `"name": "flow-refactor-audit"`, `"displayName": "Flow Refactor & Health Audit"`, `assets/logo.svg`, and 3 starter prompts covering Pit-Stop, Deep-Overhaul, and Module Lock-In modes.

### `REQ-02` — Universal Core (17 Lenses) + Auto-Detected Stack Overlays
- **Description**: Evaluate any language and database model using a two-layer checklist architecture.
- **Acceptance Criteria**:
  - **Layer 1 (`references/universal-core-lenses.md`)**: Always loaded; covers all 17 lenses across Relational SQL, Document/NoSQL, and Local Files/APIs.
  - **Layer 2 (`references/flutter-android-lenses.md` & `references/web-firestore-lenses.md`)**: Loaded automatically when `pubspec.yaml`/`android/` or `package.json`/`firebase.json`/`firestore.rules` are detected.
  - In multi-package workspaces (e.g., `log_core` + `FitLog` + `BiteLog`), inspects the shared core package alongside consuming apps and sequences fixes `shared_core -> apps`.

### `REQ-03` — Three Audit Modes
- **Description**: Support three right-sized inspection scopes tailored to the change size.
- **Acceptance Criteria**:
  - **Mode 1 — Module Lock-In**: Inspects a newly prototyped feature, named `SCR-xxx` screen, or current uncommitted/latest diff plus its immediate dependencies.
  - **Mode 2 — Pit-Stop Audit**: Inspects files changed across recent commits (target window: last ~5–15 commits, or since the last recorded audit in `docs/audit-history.md`) plus their shared Front Doors and state controllers.
  - **Mode 3 — Deep Overhaul Audit**: Inspects the entire codebase across all screens, state controllers, shared capabilities, repositories, backend functions, schemas/rules, and release config.

### `REQ-04` — Specialist Read-Only Subagents & 17-Lens Coverage
- **Description**: Prevent micro UI/state bugs from getting buried under macro architectural findings by dividing Pit-Stop and Deep-Overhaul scans across 4 specialist read-only `research` subagents (while Mode 1 inspects directly or via 1 focused subagent).
- **Acceptance Criteria**:
  - For Pit-Stop and Deep Overhaul, invokes **4 parallel read-only `research` subagents** covering all 17 lenses from `references/universal-core-lenses.md`:
    - **Specialist A**: *Lens 1 (Implicit State Machines & Dead-End UI)*, *Lens 2 (Async Races, Leaks & Double-Taps)*, *Lens 11-UI (Render & Client Resource Efficiency)*, *Lens 12 (Accessibility & UX Consistency)*.
    - **Specialist B**: *Lens 4 (Monoliths, Duplication & Dead Code)*, *Lens 7 (Architectural Drift & Layer Boundaries)*, *Lens 8 (Business Rules & Workflow Consistency)*, *Lens 13 (Configuration & Feature Lifecycle)*, *Lens 17 (Shared Code, Design System & "One Front Door Per Capability")*.
    - **Specialist C**: *Lens 3 (Data Integrity & Multi-Layer Security Parity)*, *Lens 5 (Offline, Multi-Device & API Resilience)*, *Lens 9 (Schema Evolution & Backward Compatibility)*, *Lens 11-DB (Query, Index & Billing Efficiency)*.
    - **Specialist D**: *Lens 6 (Production & Agent Readiness `AX`)*, *Lens 10 (Error Handling & Observability)*, *Lens 14 (Dependency & Supply-Chain Health)*, *Lens 15 (Testability & Regression Protection)*, *Lens 16 (Operational Recovery & Change Safety)*.
  - For Module Lock-In (1–3 files), inspects directly or via 1 focused read-only subagent across applicable lenses.
  - If any subagent fails or times out, synthesizes completed lenses and documents the missing scope under *Skipped / Incomplete Lenses*; if all subagents fail, halts and reports the failure instead of offering remediation plans.

### `REQ-05` — Evidence-Backed Plain-English Audit Report & Scope Selection
- **Description**: Present findings in `refactor_audit_report.md` (`references/audit-report-template.md`) before proposing any edits.
- **Acceptance Criteria**:
  - Every `REF-xxx` finding cites verified `file:///...#Lxx-Lyy` links, classifies itself as `Confirmed Defect`, `Probable Risk`, or `Improvement Opportunity`, and rates `Priority (P0-P3)`, `Effort (S/M/L)`, and `Regression Risk (Low/Medium/High)` separately.
  - Translates technical findings into plain-English real-world impact.
  - Calls `ask_question` so the user selects Full Phased Refactor, P0/P1 Stabilization Only, Audit Report Only, or **`More to discuss`** (which emits a brief plain-chat prompt with no `ask_question` cards and zero file edits/plan drafting, waits for the user's free-text reply, discusses freely, and returns to scope selection or exits cleanly on request).

### `REQ-06` — Plan Approval, Pre-Flight Git Restore Tag, Characterization Tests & Registry Sync
- **Description**: Guarantee safe, reversible refactoring execution.
- **Acceptance Criteria**:
  - Follows the always-on global Plan Approval Gate (`plugins/flow-research-resolve/rules/AGENTS.md`, including read-only Plan Mode handling): writes `implementation_plan.md` + calls `ask_question` with neutral 2 options (**`Approve`** [no `(Recommended)`] and **`More to discuss`**; plain-text fallback if unavailable), pausing quietly on **`More to discuss`** with no cards and zero workspace edits/commands until free-text discussion settles, then updating/keeping the plan or cancelling.
  - Creates an annotated Git restore tag **only after** explicit `Approve` and before editing source files (`pre-refactor-YYYYMMDD`, disambiguating same-day collisions with `-HHMM` or `-2`); if the working tree has uncommitted edits, warns and confirms stashing/checkpointing before tagging, and if the workspace is not a Git repository, warns and asks confirmation before proceeding without a tag.
  - Delegates any `firestore.rules` creation or modification strictly to `firestore-rules-author`; if `firestore-rules-author` is unavailable in the environment, stops and reports the blocked `firestore.rules` steps rather than editing rules directly.
  - Writes characterization tests before splitting fragile modules, enforces green analyzer/test gates after each sub-phase (halting and offering user-confirmed rollback guidance to the restore tag if a sub-phase fails), prioritizes syncing `docs/PROJECT_MAP.md` (`SCR-001`+) and `GEMINI.md` (updating `DEBUG_SCREEN_ID_MAP.csv` only if present in legacy workspaces), and appends `docs/audit-history.md`.

### `REQ-07` — Bundled Always-On Universal Architectural Guardrails Rule (`rules/AGENTS.md`)
- **Description**: Serve as the Layer 1 Single Source of Truth (SSOT) for universal architectural invariants across every Antigravity workspace and subagent.
- **Acceptance Criteria**:
  - Ships a compact, plain-Markdown (no YAML frontmatter) `rules/AGENTS.md` inside `plugins/flow-refactor-audit/` encoding Laws 1–6 (One Front Door / 7 shared buckets, explicit state unions, async concurrency & cleanup, data/security parity, ~400–500 LOC modularity ceiling flagged via `>400 LOC` early-warning scans + visible `DebugScreenId` wrapper with red background, bright white text, and Settings toggle synced to `docs/PROJECT_MAP.md`, and Day-0 foundation).
  - Explicitly defers to Layer 2 on-demand stack overlays for platform specifics and Layer 3 workspace `GEMINI.md` for project-specific rules or intentional overrides.

---

## 4. Non-Functional Requirements & Guardrails
- **`NFR-01` — Read-Only Assessment Default**: Zero workspace file mutations during Steps 0–2.
- **`NFR-02` — Decision Memory (`docs/audit-history.md`)**: Respects previously accepted/deferred trade-offs recorded in `<workspace>/docs/audit-history.md` unless newly broken or worsened.
- **`NFR-03` — Progressive Context Disclosure**: Keeps lens checklists and report templates in `skills/flow-refactor-audit/references/`.

---

## 5. Decision Rationale Log

| Decision Area | Chosen Approach | Rejected Alternative(s) & Trade-Offs | Rationale |
| :--- | :--- | :--- | :--- |
| **Universal Core + Auto-Detected Overlays** | Layer 1 (17 universal lenses) + Layer 2 stack overlays (`Flutter/Android`, `Web/Firestore`) | Monolithic framework-specific checklists or generic-only checks (rejected: either bloats irrelevant stacks or misses platform traps) | Keeps `/flow-refactor-audit` stack-agnostic while catching platform-specific bugs automatically. |
| **4 Parallel Specialist Subagents** | Split Pit-Stop/Deep Overhaul across Specialists A–D (1 subagent/direct for Module Lock-In) | Single-pass full-repo review (rejected: micro UI/state bugs get drowned out by macro findings); trade-off: higher token cost on Deep Overhaul | Prevents blind spots across UI state, shared Front Doors, data/security, and observability. |
| **Always-On Layer 1 Rule (`rules/AGENTS.md`)** | Compact always-on global rule (`Laws 1–6`) deferring to Layer 2/3 | On-demand skill only (rejected: normal coding sessions without `/flow-refactor-audit` would bypass `One Front Door` and state-union guardrails) | Establishes baseline architectural discipline across all conversations. |
| **Report Scope & `More to discuss` Off-Ramp** | Separate report artifact + scope gate (`Full` / `P0-P1` / `Report Only` / `More to discuss`) | Auto-drafting code fixes immediately after scan (rejected: commits to large refactors before user agrees on priority or trade-offs) | Guarantees read-only visibility and discussion space before planning or editing. |

---

## 6. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-11-17 | `v1.0` | Initial 17-lens universal + overlay refactoring audit plugin created. |
| 2026-11-18 | `v1.1` | Renamed from `refactor-audit` to `flow-refactor-audit` (`/flow-refactor-audit`) and consolidated into the `Gemini-Skills` repository. |
| 2026-12-03 | `v1.2` | Added `REQ-07`: bundled always-on Layer 1 SSOT Architectural Guardrails (`rules/AGENTS.md`) including `DebugScreenId` + Settings toggle and 3-layer precedence. |
| 2026-12-04 | `v1.3` | Updated `REQ-05`, `REQ-06`, and workflow diagram to add `More to discuss` (quiet pause) to Step 2 scope selection, align Step 3 plan approval to neutral `Approve` / `More to discuss` via `plugins/flow-research-resolve/rules/AGENTS.md`, and replace stale `implementation_protocol.md` reference. |
| 2026-12-04 | `v1.4` | Applied Goldfish Mode 1 Must-Fix revisions (`SC-01`..`SC-04`, `SC-08`..`SC-10`): fixed `Pause` diagram loop, added `Acceptance Criteria` + all 17 lens names + partial/total subagent failure handling to `REQ-03`/`REQ-04`, harmonized `>400 LOC` scan vs `~400-500 LOC` ceiling, prioritized `docs/PROJECT_MAP.md`, defined post-approval Git tag collision/dirty-tree/non-Git/rollback and `firestore-rules-author` fallback rules, and added Section 5 Decision Rationale Log. |
