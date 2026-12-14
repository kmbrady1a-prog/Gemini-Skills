# Requirements Specification: `flow-research-resolve` (`/flow-research-resolve`) & `/flow-*` Suite Organization

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
When working in an existing codebase, jumping straight into `/plan` skips collaborative exploration of how the code actually works today and what technical trade-offs exist, while `/flow-discuss-design` (formerly `/discuss-design`) is intentionally product- and requirements-oriented with a light code scan and a hard ban on file-by-file planning. Additionally, as custom skills multiply, unprefixed skill names get lost inside Antigravity's full list of built-in and marketplace skills, and global plugins in `~/.gemini/config/plugins/` need a version-controlled home inside `c:\Users\User1\Documents\DevProjects\Gemini-Skills` for Git and GitHub backup.

### Goals
1. **Create `/flow-research-resolve`**: A dedicated code-investigation and solution-resolution skill (`flow-research-resolve`) that traces how existing code works right now ("As-Is"), presents plain-language cause-and-effect explanations backed by Mermaid diagrams and clickable `file:line` citations, facilitates interactive comparison of 2–3 concrete solution options (with 1 `(Recommended)` engineering option), and wraps up with the user's choice of saving a workspace resolution spec (`docs/specs/<slug>-resolution.md`) or directly generating `implementation_plan.md`.
2. **Standardize on the `/flow-*` Prefix Across Separate Modular Plugins**: Name all personal engineering workflow plugins and skills with the `flow-` prefix so typing `/flow-` in the chat slash menu immediately filters and groups them together across the 6-plugin suite (`flow-discuss-design`, `flow-research-resolve`, `flow-refactor-audit`, `flow-security-audit`, `flow-spec-check`, and `flow-project-map`).
3. **Establish `Gemini-Skills` as the Version-Controlled Git/GitHub Repository**: Store all code, skills, references, rules, assets, and specification docs for the `/flow-*` plugin suite inside `c:\Users\User1\Documents\DevProjects\Gemini-Skills`, synchronized with the live global plugin directories under `C:\Users\User1\.gemini\config\plugins\`.

### Explicit Non-Goals / Deferred Scope
- **No Premature Application Code Edits**: `/flow-research-resolve` never creates, edits, or deletes application source code, tests, or build configs during the research and solution-discussion phases.
- **No Monolithic Plugin Bundle**: Keep the `/flow-*` plugins separate rather than merging them into a single combined plugin so individual plugins can be added and toggled independently.

---

## 2. Architecture Context, Recommended Structure & Visual Flows

### Repository & Global Plugin Structure
- **Central Git Repository (`c:\Users\User1\Documents\DevProjects\Gemini-Skills\`)**:
  ```text
  Gemini-Skills/
  ├── README.md                                      # Suite overview, 6-plugin workflow lifecycle & sync instructions
  ├── .gitignore
  ├── docs/
  │   ├── PROJECT_MAP.md                             # Low-token repo front-door & smart doc index
  │   └── specs/
  │       ├── flow-discuss-design-requirements.md
  │       ├── flow-research-resolve-requirements.md  # This specification
  │       ├── flow-refactor-audit-requirements.md
  │       ├── flow-security-audit-requirements.md
  │       ├── flow-spec-check-requirements.md
  │       └── flow-project-map-requirements.md
  ├── plugins/
  │   ├── flow-discuss-design/                       # Full plugin bundle (plugin.json, assets/, skills/flow-discuss-design/)
  │   ├── flow-research-resolve/                     # Full plugin bundle (plugin.json, assets/, rules/AGENTS.md, skills/flow-research-resolve/)
  │   ├── flow-refactor-audit/                       # Full plugin bundle (plugin.json, assets/, rules/AGENTS.md, skills/flow-refactor-audit/)
  │   ├── flow-security-audit/                       # Full plugin bundle (plugin.json, assets/, skills/flow-security-audit/)
  │   ├── flow-spec-check/                           # Full plugin bundle (plugin.json, assets/, rules/AGENTS.md, skills/flow-spec-check/)
  │   └── flow-project-map/                          # Full plugin bundle (plugin.json, assets/, rules/AGENTS.md, skills/flow-project-map/)
  └── scripts/
      └── sync-plugins.ps1                           # One-command sync between Gemini-Skills/plugins/* and ~/.gemini/config/plugins/*
  ```
- **Global Active Plugins (`C:\Users\User1\.gemini\config\plugins\`)**:
  - `flow-discuss-design`, `flow-research-resolve`, `flow-refactor-audit`, `flow-security-audit`, `flow-spec-check`, and `flow-project-map` (each synced from `plugins/<name>/`).

### End-to-End `/flow-research-resolve` Workflow Diagram
```mermaid
flowchart TD
    Start(["User invokes /flow-research-resolve\nwith a change, bug, or workflow question"]) --> CheckWS{"Active codebase\nworkspace open?"}
    CheckWS -- "No" --> Halt["Stop & ask user to open\nthe target project workspace"]
    CheckWS -- "Yes" --> FastLookup["Step 0: Check docs/PROJECT_MAP.md first\n(fallback: GEMINI.md registries, docs/specs/,\nsibling shared packages if imported)"]
    FastLookup --> Clarify{"Prompt clear enough\nto trace immediately?"}
    Clarify -- "Too vague to locate" --> QuickAsk["Ask 1-2 clickable ask_question cards\n(or plain text if open-ended) to pinpoint target"] --> Trace
    Clarify -- "Clear (Default)" --> Trace["Step 1: Autonomous Read-Only Code & Doc Trace\n(Entry points -> State/Controllers -> Services/DB + SDK docs)\nAdapt lens: Feature Change | Bug Root Cause | Workflow Map"]

    Trace --> Board["Step 2: Initialize Live Research & Resolution Board\n(Full Plain-Language 'As-Is' Summary + Mermaid Flow + Verified file:line Links\n+ 2-3 Options + Mirrored Questions -> 1-4 Clickable ask_question Cards)"]
    Board --> Loop["Step 3: Adaptive Clickable ask_question Loop (1-4 Cards/Turn)\nAuto-trace follow-up code/doc questions, verify shared Front-Door reuse\n& run Proactive Readiness Check (Save spec | Generate plan | More to discuss)"]
    Loop --> Converged{"Solution locked\n& user signs off?"}
    Converged -- "More to discuss (quiet pause)" --> PauseChat["Pause quietly with brief plain-chat prompt\n(no cards, zero edits); wait for user reply"] --> Loop
    Converged -- "Yes (Sign-off)" --> Choice{"Step 4: Clickable ask_question\nWrap-Up Output Choice"}
    Choice -- "Option A: Save Resolution Spec" --> SaveSpec["Write docs/specs/<slug>-resolution.md\n(Ready for /plan in any session)"]
    Choice -- "Option B: Direct Implementation Plan" --> MakePlan["Write implementation_plan.md artifact\n(Artifact-Only exit_plan_mode hand-off if Plan Mode blocks write_file;\n4-point Check + neutral ask_question: Approve / More to discuss)"]
    MakePlan --> PlanGate{"Plan Approval Gate"}
    PlanGate -- "Approve" --> Execute["Execute approved plan"]
    PlanGate -- "More to discuss" --> PausePlan["Pause quietly (zero edits/commands; re-enter Plan Mode if supported);\ndiscuss free-text reply, then update/keep plan, switch to Option A, or cancel"]
    PausePlan --> MakePlan
    PausePlan -- "Switch to Option A" --> SaveSpec
    PausePlan -- "Cancel" --> Cancelled(["Planning cancelled — zero code edits"])
```

---

## 3. Functional Requirements

- **`REQ-01` — Skill Identity & Three-Scenario Scope (`/flow-research-resolve`)**
  - **Description**: Package `flow-research-resolve` as a standalone global plugin and skill triggered via `/flow-research-resolve` or natural prompts asking to research how existing code works and discuss a solution before planning.
  - **Acceptance Criteria**:
    - Supports three investigation modes, adapting its trace focus automatically:
      1. **Feature Change / Extension Mode**: Traces how the target feature currently works and identifies the cleanest integration and modification points.
      2. **Bug / Unexpected Behavior Mode**: Traces the symptom back through state transitions, async calls, and data writes to isolate the verified root cause.
      3. **Workflow / Architectural Bottleneck Mode**: Maps end-to-end execution, state ownership, and coupling across modules to evaluate cleaner designs.

- **`REQ-02` — Trace-First Autonomous Code Investigation**
  - **Description**: Perform a deep read-only trace of the relevant code path *before* presenting the first substantive response, unless the prompt is too ambiguous to know which screen or subsystem to inspect.
  - **Acceptance Criteria**:
    - Traces entry points (screens/routes/handlers), state controllers/notifiers/unions, services/repositories, and database/API boundaries.
    - Every claim about current code behavior cites verified `file:///...#Lxx-Lyy` line ranges observed directly via read-only tools.

- **`REQ-03` — Plain-Language Communication with Visual & Clickable Evidence**
  - **Description**: Explain code mechanics, root causes, and architectural trade-offs in clear, plain English rather than dumping raw code blocks or dense jargon.
  - **Acceptance Criteria**:
    - Explains "As-Is" behavior in everyday cause-and-effect language backed by clickable `file:line` links.
    - Includes a valid Mermaid diagram (`flowchart`, `sequenceDiagram`, or `stateDiagram-v2`) showing the current "As-Is" flow (and proposed "To-Be" flow when helpful).

- **`REQ-04` — Dual Wrap-Up Hand-Off (User Choice at Sign-Off)**
  - **Description**: When the user locks in a solution and signs off, let the user choose via clickable `ask_question` (unless already selected) between saving a workspace resolution document or jumping straight into an implementation plan.
  - **Acceptance Criteria**:
    - **Option A (`docs/specs/<slug>-resolution.md`)**: Writes a structured, version-controllable resolution document in the active project workspace containing the *As-Is Code Summary & Diagram*, *Chosen Solution*, *Exact File & Shared Front-Door Touchpoints*, *4-Point Foundation & Reuse Check*, *Verification Cases*, and *Preserved Open Questions*, ready for `/plan`.
    - **Option B (Direct `implementation_plan.md`)**: Generates `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) adhering strictly to `plugins/flow-research-resolve/rules/AGENTS.md` (including the 4-Point **Foundation & Reuse Check** defined in `REQ-10`) — using the strict **Artifact-Only `exit_plan_mode` Hand-Off** (`NFR-04`) if read-only Plan Mode blocks `write_file` — and immediately invokes `ask_question` (`"Do you approve this implementation plan?"` with neutral 2 options **`Approve`** [no `(Recommended)`] and **`More to discuss`**, dropping `"Request changes"`; falling back to a plain-text approval prompt if `ask_question` is unavailable) before any workspace code edits. Choosing **`More to discuss`** pauses quietly with a brief plain-chat prompt (zero cards, zero workspace edits or shell commands), waits for the user's free-text reply, and then allows revising or keeping the plan (re-presenting the approval gate), switching to Option A (`docs/specs/<slug>-resolution.md`), or cancelling.

- **`REQ-05` — Fast-Path Project Registry & Multi-Package Discovery**
  - **Description**: Check project maps, lookup tables, and shared sibling packages first so research is fast, accurate, and aligned with project architecture.
  - **Acceptance Criteria**:
    - Checks `docs/PROJECT_MAP.md` first (when present) to locate mapped screens (`SCR-001`+), Shared Front-Door modules, and specs in one hop; falls back to `GEMINI.md` tables, `docs/specs/`, and any project-declared legacy screen maps (such as `DEBUG_SCREEN_ID_MAP.csv` or `W-SCR-xxx` web screen IDs if present in legacy workspaces) before running broad filesystem searches.
    - Automatically follows imports and call paths into sibling shared packages when a workspace imports a local monorepo or adjacent shared package (e.g., `../log_core`).

- **`REQ-06` — Structured Solution Options with `(Recommended)` Engineering Stewardship**
  - **Description**: Present 2–3 concrete solution options grounded in the actual files discovered, guiding technical quality while respecting user control over product/UX choices, and collect decisions via clickable `ask_question` cards.
  - **Acceptance Criteria**:
    - For each option, states in plain language:
      1. **How It Works**: Plain-English summary of the change.
      2. **Blast Radius (Files & Shared Modules Affected)**: Which screens, controllers, services, schemas, or shared packages are touched.
      3. **Trade-Offs & Regression Risk**: Pros, cons, and what existing behavior must be protected/tested.
    - Marks one option `(Recommended)` with a 1-sentence plain-English *"Why"* whenever an option clearly wins on engineering best practices (e.g., reuses an existing `GEMINI.md` Shared Front Door, avoids implicit boolean state flags, reduces regression risk), while staying neutral on purely product/UX preferences.
    - Presents the Solution Option picker and focused follow-up decisions via **1–4 adaptive clickable `ask_question` cards** (dropping to 1 card when a foundational choice gates downstream questions; using `is_multi_select: true` where multiple behaviors/edge cases apply together; never manually adding `"Other"` or numbering options; falling back to plain text only for truly open-ended prompts).

- **`REQ-07` — Seamless Follow-Up Code & External Technical Doc Tracing**
  - **Description**: Automatically run targeted follow-up code traces and external technical/SDK documentation lookups during the discussion loop whenever needed to answer questions or verify feasibility.
  - **Acceptance Criteria**:
    - Uses read-only file/search tools (or the read-only `research` subagent) for local follow-up traces and `search_web` for external SDK, library, API, or platform documentation without forcing unnecessary permission prompts.
    - Updates the live Board with newly verified facts and citations.

- **`REQ-08` — Live Visible Research & Resolution Board Artifact**
  - **Description**: Maintain a single live artifact (`research-resolution-board.md`) in `<appDataDir>/brain/<conversation-id>/` (`UserFacing: true`, `RequestFeedback: false`) throughout the session.
  - **Acceptance Criteria**:
    - Structured via `references/board-template.md` with sections for:
      1. *Investigation Goal & Mode* (`Feature Change` | `Bug Root Cause` | `Workflow / Architecture`)
      2. *"As-Is" Code Reality & Visual Flow* (Plain-English narrative + Mermaid diagram + Key Code Touchpoints table)
      3. *Key Findings, Root Cause & Shared Front-Door Check*
      4. *Candidate Solution Options & Trade-Off Matrix* (`(Recommended)` badge, Blast Radius, Regression Risk)
      5. *Locked Resolution & 4-Point Foundation Check*
      6. *Open Questions & Edge Cases*
    - Never repeats the full Board in chat (unless read-only Plan Mode denies `write_file`); provides a full plain-language explanation of findings/updates plus a concise mirrored summary of the questions in chat right above **1–4 clickable `ask_question` cards** per turn. Once converged, presents a clickable **Proactive Readiness Check** offering **`Save resolution spec`**, **`Generate implementation_plan.md`**, and **`More to discuss`** (which pauses quietly with a brief plain-chat prompt, zero `ask_question` cards, and zero file edits until the user replies in free text and signals readiness to resume or exit).

- **`REQ-09` — `/flow-*` Renaming, Multi-Plugin Organization & `Gemini-Skills` Git Repository Capture**
  - **Description**: Standardize personal workflow plugins on the `flow-` prefix across separate modular plugins and maintain their source and documentation in `c:\Users\User1\Documents\DevProjects\Gemini-Skills`.
  - **Acceptance Criteria**:
    - Global plugins in `C:\Users\User1\.gemini\config\plugins\` are installed as distinct modular `/flow-*` plugins (`flow-discuss-design`, `flow-research-resolve`, `flow-refactor-audit`, `flow-security-audit`, `flow-spec-check`, `flow-project-map`), each invocable by `/flow-<name>`.
    - Legacy unprefixed/old-prefixed global plugin folders (`discuss-design`, `refactor-audit`, `my-*`) are cleaned up so duplicate commands do not clutter the slash menu.
    - `c:\Users\User1\Documents\DevProjects\Gemini-Skills` contains the complete source and documentation under `plugins/flow-*/`, specification documents in `docs/specs/`, `docs/PROJECT_MAP.md`, a root `README.md`, `.gitignore`, and `scripts/sync-plugins.ps1` (supporting `-Direction PushToGlobal` and `-Direction PullFromGlobal`).

- **`REQ-10` — Always-On Global Implementation Plan & Approval Gate Rule (`rules/AGENTS.md`)**
  - **Description**: Ship a plain-Markdown always-on plugin rule (`plugins/flow-research-resolve/rules/AGENTS.md`) so every conversation across all workspaces enforces a reviewable `implementation_plan.md` artifact with the 4-Point Foundation & Reuse Check and explicit user approval before editing workspace files or running mutating commands.
  - **Acceptance Criteria**:
    - Plain Markdown with NO YAML frontmatter, preserving current planning timing (zero extra pre-planning confirmation friction), enforcing the **4-Point Foundation & Reuse Check** in every plan: (1) *Shared Front Doors & UI Consistency* (`docs/PROJECT_MAP.md` / `GEMINI.md` / Theme reuse), (2) *Screen / Workflow States* (happy, empty, loading/saving, error, explicit state unions), (3) *Interruptions, Concurrency & Idempotency* (back/close mid-flow, double-tap/re-entrancy, offline/retry safety, sync), and (4) *Evolution, Backward Compatibility & Security Sync* (clean refactors vs. bolt-on flags, DB/backup compatibility, `firestore-rules-author` delegation, `docs/PROJECT_MAP.md` / `GEMINI.md` sync).
    - Enforces normal `write_file` -> `ask_question` (`"Do you approve this implementation plan?"` with neutral 2 options **`Approve`** [no `(Recommended)` badge] and **`More to discuss`**, dropping `"Request changes"`; plain-text fallback if `ask_question` is unavailable), quiet pause behavior on **`More to discuss`** (brief plain-chat prompt, no cards, zero workspace edits or shell commands, wait for free-text input, then update or keep the plan and re-present the approval gate, switch to spec export, or cancel), and the strict **Read-Only Plan Mode Artifact-Only Hand-Off** (`NFR-04`—including after `/plan` and `/grill-me`, an interactive design-interview slash command).

- **`REQ-11` — Optional 1-Line Intentional Prototype Shortcut in `rules/AGENTS.md` & `/flow-plan` Choice A Handoff**
  - **Description**: Support rapid iterative prototyping inside the 4-Point Foundation Check without bloating `rules/AGENTS.md`, and route saved `*-resolution.md` specs to `/flow-plan`.
  - **Acceptance Criteria**:
    - Adds an optional 1-line **Intentional Prototype Shortcut / Rule Exception** note (`Rule bent | Why needed now | Cleanup trigger`) inside Point 4 (*Evolution, Backward Compatibility & Security Sync*) of the 4-Point Check in `plugins/flow-research-resolve/rules/AGENTS.md` while keeping the rule concise.
    - Updates Choice A (`docs/specs/<slug>-resolution.md`) handoff messaging in `SKILL.md` and `references/resolution-template.md` to recommend `/flow-plan` as the default next step (with built-in `/plan` as fallback).

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`NFR-01` — Strict Read-Only Boundary During Research & Discussion**
  - **Description**: Prevent premature or unapproved edits to project source code while investigating and discussing solutions.
  - **Acceptance Criteria**:
    - During `/flow-research-resolve`, the agent MUST NEVER create, edit, or delete application source code, tests, scripts, or build/config files.
    - Permitted file writes are strictly limited to:
      1. `<appDataDir>/brain/<conversation-id>/research-resolution-board.md`
      2. `<workspace>/docs/specs/<slug>-resolution.md` (when User chooses Wrap-Up Option A)
      3. `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (when User chooses Wrap-Up Option B, followed immediately by `ask_question` approval)

- **`NFR-02` — Progressive Context Disclosure**
  - **Description**: Keep `SKILL.md` concise so long investigation sessions stay fast and context-efficient.
  - **Acceptance Criteria**:
    - Store detailed Markdown templates for the live Board (`references/board-template.md`) and exported workspace Resolution document (`references/resolution-template.md`) inside `skills/flow-research-resolve/references/`.

- **`NFR-03` — Cross-Skill Hand-Off Cohesion**
  - **Description**: Ensure the `/flow-*` skills reference each other using their `/flow-*` names and fit together seamlessly with `/plan`.
  - **Acceptance Criteria**:
    - `/flow-discuss-design`, `/flow-research-resolve`, `/flow-refactor-audit`, `/flow-security-audit`, `/flow-spec-check`, and `/flow-project-map` cross-reference each other by their `/flow-*` names in `SKILL.md` and `README.md`.

- **`NFR-04` — Read-Only Planner Mode Handling & Artifact-Only `exit_plan_mode` Hand-Off**
  - **Description**: Ensure `implementation_plan.md` always appears in the left-hand Artifacts column for review while preventing read-only Planner Mode `write_file` denials from bypassing explicit user approval or exposing unapproved workspace writes during `More to discuss`.
  - **Acceptance Criteria**:
    - During Steps 0–3, if read-only Plan Mode denies `write_file` for `research-resolution-board.md`, the agent presents the structured Board inline in chat so Plan Mode remains active until Step 4.
    - At Step 4 Choice B (or any planning flow governed by `rules/AGENTS.md`), if read-only Plan Mode blocks `write_file` for `implementation_plan.md`, the agent calls `exit_plan_mode` with a strict **Artifact-Only** hand-off instructing the execution turn to **ONLY** write `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) AND immediately present the clickable `ask_question` approval prompt (`Approve` / `More to discuss`, or plain-text approval prompt if `ask_question` is unavailable) before ending the turn.
    - Until explicit `Approve` arrives in a subsequent turn—including throughout any `More to discuss` pause/discussion—the agent remains strictly read-only (zero workspace file edits or mutating shell commands, and re-enters Plan Mode via `enter_plan_mode` if supported by the host before resuming discussion). If `write_file` still fails or `exit_plan_mode` is cancelled, the agent presents the plan inline in chat and halts without editing workspace files.

---

## 5. Domain Knowledge, External Data Sources & References
- **Antigravity Plugin & Skill Loader Rules**:
  - Skill slash-command filtering keys off the `name` field in `skills/<skill-name>/SKILL.md` frontmatter (`name: flow-discuss-design`, `name: flow-research-resolve`, etc.).
  - Plugin uniqueness keys off `name` in `plugin.json` and the install directory name under `C:\Users\User1\.gemini\config\plugins\<dir>\`.
- **Global Architectural & Workflow Rules Referenced**:
  - `plugins/flow-refactor-audit/rules/AGENTS.md` *(universal Layer 1 Architectural Guardrails SSOT; superseding legacy `~/.gemini/config/rules/architecture_guardrails.md`)*
  - `plugins/flow-research-resolve/rules/AGENTS.md` *(global Plan Approval Gate; superseding legacy `~/.gemini/config/rules/implementation_protocol.md`)*
  - `plugins/flow-project-map/rules/AGENTS.md` *(low-token `docs/PROJECT_MAP.md` routing; superseding ad-hoc CSV lookup rules)*

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rejected Alternative(s) & Trade-Offs | Rationale |
| :--- | :--- | :--- | :--- |
| **Dedicated Skill vs. Mode in `discuss-design`** | Dedicated `/flow-research-resolve` plugin & skill | Merging into `/flow-discuss-design` (rejected: pollutes non-programmer ideation with code archaeology) | Keeps product requirements discovery distinct from code-level technical resolution. |
| **Slash Command Discoverability** | `/flow-*` prefix across separate modular plugins | Single monolithic `/flow` plugin (rejected: prevents toggling individual workflows independently and bloats `SKILL.md`) | Typing `/flow-` groups all custom workflows while preserving independent modularity. |
| **Investigation Scope** | All 3 modes (Feature change, Bug root-cause, Workflow untangling) | Bug-only debugger skill (rejected: duplicates tracing setup for feature changes and refactors) | Provides one consistent command whenever starting from existing code reality. |
| **Research Start Behavior** | Trace-First, Then Present | Clarify-First before reading code (rejected: forces slow back-and-forth before grounding); trade-off: slightly higher initial read cost if prompt is underspecified (mitigated by Step 0 clarity check) | Immediately grounds Turn 1 in real `file:line` evidence and concrete options. |
| **Communication Style** | Plain Language + Mermaid Flow + Clickable `file:line` Links | Raw code dumps (rejected: unreadable for non-programmers and obscures cause-and-effect) | Makes complex code mechanics verifiable without walls of raw snippets. |
| **Interactive Decision UX** | Clickable `ask_question` Protocol (1–4 adaptive cards + mirrored summary; plain-text fallback) | Plain-text questionnaires only (rejected: slower multi-question replies); fallback mitigates environments where `ask_question` is unavailable | Speeds up structured choices while keeping the transcript self-contained. |
| **Follow-up Research** | Auto-trace both local code and external technical/SDK docs | Pausing for permission on every SDK lookup (rejected: stalls technical option evaluation) | Keeps technical feasibility checks fluid. |
| **Wrap-Up Hand-Off** | User's choice at sign-off (`docs/specs/<slug>-resolution.md` vs. direct `implementation_plan.md`) | Always forcing spec export (rejected: adds extra session friction for small fixes) | Supports both durable repo specs and immediate implementation planning. |
| **Read-Only Plan Mode Hand-Off** | Inline Board in Steps 0–3 + Strict Artifact-Only `exit_plan_mode` Hand-Off (with read-only enforcement on `More to discuss`) | Deferring `implementation_plan.md` creation until after `Approve` (rejected: removes left-hand Artifact review pane); trade-off: relies on strict read-only guardrails after `exit_plan_mode` | Keeps `implementation_plan.md` reviewable in the Artifacts column while forbidding edits until explicit `Approve`. |
| **Git & GitHub Source Repository** | Capture `/flow-*` plugins + specs in `Gemini-Skills` with `sync-plugins.ps1` | Editing global `~/.gemini/config/plugins/` directly (rejected: unversioned and hard to back up) | Gives one version-controlled source of truth synced to global plugins. |
| **Plan Approval Gate & Pause UX** | Neutral `Approve` / `More to discuss`, preserved planning timing, quiet pause | Adding mandatory `"Ready to plan?"` pre-gate or keeping `"Request changes"` + `(Recommended)` (rejected: adds click friction on clear tasks and nudges premature approval) | Prevents premature approvals while giving a clean free-text discussion pause without slowing clear tasks. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None — all design decisions resolved.

### Unconfirmed Assumptions
- None.

### Pending Research
- None.

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-11-18 | `v1.0` | Initial specification created for `flow-research-resolve` and the `/flow-*` 3-plugin suite in `Gemini-Skills`. |
| 2026-11-26 | `v1.1` | Added always-on global Plan Approval Gate rule (`rules/AGENTS.md`) and read-only Plan Mode / `exit_plan_mode` safeguards in `SKILL.md` and `resolution-template.md`. |
| 2026-11-26 | `v1.2` | Added Interactive Clickable Questioning Protocol (`ask_question` across Steps 0, 2, 3, and 4) and strict Artifact-Only `exit_plan_mode` Hand-Off for `implementation_plan.md`; bumped `plugin.json` to `0.3.0`. |
| 2026-12-04 | `v1.3` | Updated `REQ-04`, `REQ-08`, `REQ-10`, and `NFR-04` to standardize the neutral `Approve` / `More to discuss` approval gate (dropping `Request changes` and `(Recommended)` on `Approve`), quiet pause behavior, Plan Mode approval-card parity, Step 3 `More to discuss` label, and replacement of stale `implementation_protocol.md` pointer. |
| 2026-12-04 | `v1.4` | Applied Goldfish Mode 1 Must-Fix revisions (`SC-01`..`SC-05`, `SC-10`): fixed `my-`/3-plugin claims, prioritized `docs/PROJECT_MAP.md` and `flow-refactor-audit/rules/AGENTS.md`, defined the 4-Point Foundation & Reuse Check and Step 3 Readiness options, tightened read-only Plan Mode & `More to discuss` exit/resume flows, and added rejected alternatives to Section 6. |
| 2026-12-14 | `v1.5` | Added `REQ-11` (Optional 1-line Intentional Prototype Shortcut inside the 4-Point Check in `rules/AGENTS.md` and `/flow-plan` hand-off alignment for Choice A `*-resolution.md` specs). |
