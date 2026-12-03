# Requirements Specification: `flow-refactor-audit` (`/flow-refactor-audit`)

## 1. Problem Statement, Purpose & Scope

### Problem Statement
Rapid AI-assisted prototyping accelerates feature delivery, but over multiple features and design pivots codebases accumulate implicit boolean state machines, duplicated UI/service plumbing bypassing shared Front Doors, unguarded async race conditions, schema/security drift between client rules and backend functions, and oversized monolith files. Without a structured, evidence-based audit and test-gated refactoring workflow, codebases either suffer recurring regressions or undergo risky speculative rewrites.

### Purpose
`flow-refactor-audit` is a stack-agnostic, 17-lens architectural and health-auditing plugin triggered via `/flow-refactor-audit`. It combines a **Universal Core (17 lenses)** for any programming language and storage structure (SQL, NoSQL/Firestore, Local Files/APIs) with **Auto-Detected Stack Overlays** (Android/Flutter/SQLite and Web/React/Firestore), executing a **100% read-only assessment first** via **4 parallel specialist subagents**, presenting a plain-English `refactor_audit_report.md` artifact, and executing user-approved phased refactoring gated by Git restore tags, characterization tests, and `GEMINI.md` registry synchronization.

### Explicit Non-Goals
- **No Unapproved Code Modifications During Assessment**: Steps 0–2 are strictly read-only.
- **No Speculative Aesthetic Rewrites**: Never rewrites working code solely for style without a verified defect, probable risk, or shared-front-door consolidation purpose.

---

## 2. End-to-End Workflow

```mermaid
flowchart TD
    Start(["User invokes /flow-refactor-audit"]) --> Step0["Step 0: Discover Stack, Storage, GEMINI.md Registries,\ndocs/audit-history.md & Audit Mode\n(Module Lock-In | Pit-Stop | Deep Overhaul)"]
    Step0 --> Step1["Step 1: Non-Mutating Baseline Diagnostics\n(git status, >400 LOC scan, static analyzer, baseline tests)\n+ 4 Parallel Read-Only Specialist Subagents (17 Lenses)"]
    Step1 --> Step2["Step 2: Write Plain-English refactor_audit_report.md\n& ask_question for User Scope Selection\n(Full Phased Refactor | P0/P1 Only | Report Only)"]
    Step2 --> Scope{"User Scope Choice"}
    Scope -- "Audit Report Only" --> RecordOnly["Record any accepted deferrals in docs/audit-history.md\n(Zero source code changes)"]
    Scope -- "Full or P0/P1 Refactor" --> Step3["Step 3: Draft Phased implementation_plan.md\n(shared_core -> app; Phase 1 Tests & P0/P1 -> Phase 2 Structure)\n+ ask_question Approval + git tag pre-refactor-YYYYMMDD"]
    Step3 --> Step4["Step 4: Test-Gated Execution (0 analyzer warnings + green tests)\n+ Sync GEMINI.md / DEBUG_SCREEN_ID_MAP.csv\n+ Append docs/audit-history.md"]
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
- **Description**: Support three right-sized inspection scopes:
  1. **Mode 1 — Module Lock-In**: Fast 5-minute hardening of a newly prototyped feature, screen (`SCR-xxx`), or current diff.
  2. **Mode 2 — Pit-Stop Audit**: Periodic sweep across recent commits (~5–15 commits) and their shared Front Doors and state controllers.
  3. **Mode 3 — Deep Overhaul Audit**: Exhaustive full-codebase sweep across all screens, controllers, shared capabilities, repositories, backend functions, schemas/rules, and release config.

### `REQ-04` — 4 Parallel Read-Only Specialist Subagents
- **Description**: Prevent micro UI/state bugs from getting buried under macro architectural findings by dividing Pit-Stop and Deep-Overhaul scans across 4 specialist read-only `research` subagents:
  - **Specialist A**: Micro UI State, UX, Accessibility & Concurrency *(Lenses 1, 2, 11-UI, 12)*
  - **Specialist B**: Shared Front Doors, Architecture Drift & Business Rules *(Lenses 4, 7, 8, 13, 17)*
  - **Specialist C**: Data Integrity, Schema Evolution, Multi-Layer Security & Resilience *(Lenses 3, 5, 9, 11-DB)*
  - **Specialist D**: Regression Safety, Observability, Dependencies & Production/AX Readiness *(Lenses 6, 10, 14, 15, 16)*

### `REQ-05` — Evidence-Backed Plain-English Audit Report & Scope Selection
- **Description**: Present findings in `refactor_audit_report.md` (`references/audit-report-template.md`) before proposing any edits.
- **Acceptance Criteria**:
  - Every `REF-xxx` finding cites verified `file:///...#Lxx-Lyy` links, classifies itself as `Confirmed Defect`, `Probable Risk`, or `Improvement Opportunity`, and rates `Priority (P0-P3)`, `Effort (S/M/L)`, and `Regression Risk (Low/Medium/High)` separately.
  - Translates technical findings into plain-English real-world impact.
  - Calls `ask_question` so the user selects Full Phased Refactor, P0/P1 Stabilization Only, or Audit Report Only.

### `REQ-06` — Pre-Flight Git Restore Tag, Characterization Tests & Registry Sync
- **Description**: Guarantee safe, reversible refactoring execution.
- **Acceptance Criteria**:
  - Follows `implementation_protocol.md` (`implementation_plan.md` + `ask_question` approval).
  - Creates an annotated Git restore tag (`pre-refactor-YYYYMMDD`) before editing source files.
  - Delegates any `firestore.rules` creation or modification strictly to `firestore-rules-author`.
  - Writes characterization tests before splitting fragile modules, enforces green analyzer/test gates after each sub-phase, syncs `GEMINI.md` / `DEBUG_SCREEN_ID_MAP.csv`, and appends `docs/audit-history.md`.

### `REQ-07` — Bundled Always-On Universal Architectural Guardrails Rule (`rules/AGENTS.md`)
- **Description**: Serve as the Layer 1 Single Source of Truth (SSOT) for universal architectural invariants across every Antigravity workspace and subagent.
- **Acceptance Criteria**:
  - Ships a compact, plain-Markdown (no YAML frontmatter) `rules/AGENTS.md` inside `plugins/flow-refactor-audit/` encoding Laws 1–6 (One Front Door / 7 shared buckets, explicit state unions, async concurrency & cleanup, data/security parity, ~400–500 LOC ceiling + visible `DebugScreenId` wrapper with Settings toggle synced to `docs/PROJECT_MAP.md`, and Day-0 foundation).
  - Explicitly defers to Layer 2 on-demand stack overlays for platform specifics and Layer 3 workspace `GEMINI.md` for project-specific rules or intentional overrides.

---

## 4. Non-Functional Requirements & Guardrails
- **`NFR-01` — Read-Only Assessment Default**: Zero workspace file mutations during Steps 0–2.
- **`NFR-02` — Decision Memory (`docs/audit-history.md`)**: Respects previously accepted/deferred trade-offs recorded in `<workspace>/docs/audit-history.md` unless newly broken or worsened.
- **`NFR-03` — Progressive Context Disclosure**: Keeps lens checklists and report templates in `skills/flow-refactor-audit/references/`.

---

## 5. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-11-17 | `v1.0` | Initial 17-lens universal + overlay refactoring audit plugin created. |
| 2026-11-18 | `v1.1` | Renamed from `refactor-audit` to `flow-refactor-audit` (`/flow-refactor-audit`) and consolidated into the `Gemini-Skills` repository. |
| 2026-12-03 | `v1.2` | Added `REQ-07`: bundled always-on Layer 1 SSOT Architectural Guardrails (`rules/AGENTS.md`) including `DebugScreenId` + Settings toggle and 3-layer precedence. |
