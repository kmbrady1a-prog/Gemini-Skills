# Requirements Specification: `my-research-resolve` (`/my-research-resolve`) & `/my-*` Suite Organization

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
When working in an existing codebase, jumping straight into `/plan` skips collaborative exploration of how the code actually works today and what technical trade-offs exist, while `/my-discuss-design` (formerly `/discuss-design`) is intentionally product- and requirements-oriented with a light code scan and a hard ban on file-by-file planning. Additionally, as custom skills multiply, unprefixed skill names get lost inside Antigravity's full list of built-in and marketplace skills, and global plugins in `~/.gemini/config/plugins/` need a version-controlled home inside `c:\Users\User1\Documents\DevProjects\Gemini-Skills` for Git and GitHub backup.

### Goals
1. **Create `/my-research-resolve`**: A dedicated code-investigation and solution-resolution skill (`my-research-resolve`) that traces how existing code works right now ("As-Is"), presents plain-language cause-and-effect explanations backed by Mermaid diagrams and clickable `file:line` citations, facilitates interactive comparison of 2–3 concrete solution options (with 1 `(Recommended)` engineering option), and wraps up with the user's choice of saving a workspace resolution spec (`docs/specs/<slug>-resolution.md`) or directly generating `implementation_plan.md`.
2. **Standardize on the `/my-*` Prefix Across 3 Separate Plugins**: Name all personal engineering workflow plugins and skills with the `my-` prefix so typing `/my-` in the chat slash menu immediately filters and groups them together:
   - **`my-discuss-design`** (`/my-discuss-design`)
   - **`my-research-resolve`** (`/my-research-resolve`)
   - **`my-refactor-audit`** (`/my-refactor-audit`)
3. **Establish `Gemini-Skills` as the Version-Controlled Git/GitHub Repository**: Store all code, skills, references, assets, and specification docs for `my-discuss-design`, `my-research-resolve`, and `my-refactor-audit` inside `c:\Users\User1\Documents\DevProjects\Gemini-Skills`, synchronized with the live global plugin directories under `C:\Users\User1\.gemini\config\plugins\`.

### Explicit Non-Goals / Deferred Scope
- **No Premature Application Code Edits**: `/my-research-resolve` never creates, edits, or deletes application source code, tests, or build configs during the research and solution-discussion phases.
- **No Monolithic Plugin Bundle**: Keep the three plugins separate (`my-discuss-design`, `my-research-resolve`, `my-refactor-audit`) rather than merging them into a single combined plugin so future `/my-*` plugins can be added and toggled independently.

---

## 2. Architecture Context, Recommended Structure & Visual Flows

### Repository & Global Plugin Structure
- **Central Git Repository (`c:\Users\User1\Documents\DevProjects\Gemini-Skills\`)**:
  ```text
  Gemini-Skills/
  ├── README.md                                      # Suite overview, workflow lifecycle & sync instructions
  ├── .gitignore
  ├── docs/
  │   └── specs/
  │       ├── my-discuss-design-requirements.md      # Captured & updated from discuss-design
  │       ├── my-research-resolve-requirements.md    # This specification
  │       └── my-refactor-audit-requirements.md      # Captured & documented for refactor-audit
  ├── plugins/
  │   ├── my-discuss-design/                         # Full plugin bundle (plugin.json, assets/, skills/my-discuss-design/)
  │   ├── my-research-resolve/                       # Full plugin bundle (plugin.json, assets/, skills/my-research-resolve/)
  │   └── my-refactor-audit/                         # Full plugin bundle (plugin.json, assets/, skills/my-refactor-audit/)
  └── scripts/
      └── sync-plugins.ps1                           # One-command sync between Gemini-Skills/plugins/* and ~/.gemini/config/plugins/*
  ```
- **Global Active Plugins (`C:\Users\User1\.gemini\config\plugins\`)**:
  - `C:\Users\User1\.gemini\config\plugins\my-discuss-design\`
  - `C:\Users\User1\.gemini\config\plugins\my-research-resolve\`
  - `C:\Users\User1\.gemini\config\plugins\my-refactor-audit\`

### End-to-End `/my-research-resolve` Workflow Diagram
```mermaid
flowchart TD
    Start(["User invokes /my-research-resolve\nwith a change, bug, or workflow question"]) --> CheckWS{"Active codebase\nworkspace open?"}
    CheckWS -- "No" --> Halt["Stop & ask user to open\nthe target project workspace"]
    CheckWS -- "Yes" --> FastLookup["Step 0: Check fast-lookup registries first\n(GEMINI.md Screen IDs / Shared Capabilities,\ndocs/specs/, sibling shared packages like log_core)"]
    FastLookup --> Clarify{"Prompt clear enough\nto trace immediately?"}
    Clarify -- "Too vague to locate" --> QuickAsk["Ask 1-2 quick questions\nto pinpoint target screen/feature"] --> Trace
    Clarify -- "Clear (Default)" --> Trace["Step 1: Autonomous Read-Only Code & Doc Trace\n(Entry points -> State/Controllers -> Services/DB + SDK docs)\nAdapt lens: Feature Change | Bug Root Cause | Workflow Map"]

    Trace --> Board["Step 2: Initialize Live Research & Resolution Board\n(Plain-Language 'As-Is' Summary + Mermaid Flow\n+ Verified file:line Links + 2-3 Options with 1 Recommended)"]
    Board --> Loop["Step 3: Plain-Language Discussion Loop (~2-4 Questions/Turn)\nAuto-trace follow-up code/doc questions, compare blast radius\n& verify shared Front-Door reuse"]
    Loop --> Converged{"Solution locked\n& user signs off?"}
    Converged -- "Need deeper trace\nor option refinement" --> Loop
    Converged -- "Yes (Sign-off)" --> Choice{"Step 4: User chooses\nWrap-Up Output"}
    Choice -- "Option A: Save Resolution Spec" --> SaveSpec["Write docs/specs/<slug>-resolution.md\n(Ready for /plan in any session)"]
    Choice -- "Option B: Direct Implementation Plan" --> MakePlan["Write implementation_plan.md artifact\n(with 4-point Foundation & Reuse Check + ask_question approval)"]
```

---

## 3. Functional Requirements

- **`REQ-01` — Skill Identity & Three-Scenario Scope (`/my-research-resolve`)**
  - **Description**: Package `my-research-resolve` as a standalone global plugin and skill triggered via `/my-research-resolve` or natural prompts asking to research how existing code works and discuss a solution before planning.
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
  - **Description**: When the user locks in a solution and signs off, let the user choose between saving a workspace resolution document or jumping straight into an implementation plan.
  - **Acceptance Criteria**:
    - **Option A (`docs/specs/<slug>-resolution.md`)**: Writes a structured, version-controllable resolution document in the active project workspace containing the *As-Is Code Summary & Diagram*, *Chosen Solution*, *Exact File & Shared Front-Door Touchpoints*, *4-Point Foundation & Reuse Check*, *Verification Cases*, and *Preserved Open Questions*, ready for `/plan`.
    - **Option B (Direct `implementation_plan.md`)**: Generates the conversation's `implementation_plan.md` artifact adhering strictly to `~/.gemini/config/rules/implementation_protocol.md` (including the 4-point **Foundation & Reuse Check**) and immediately invokes `ask_question` ("Do you approve this implementation plan?") before any code changes.

- **`REQ-05` — Fast-Path Project Registry & Multi-Package Discovery**
  - **Description**: Check project lookup tables and shared sibling packages first so research is fast, accurate, and aligned with project architecture.
  - **Acceptance Criteria**:
    - Always checks `GEMINI.md` (**Screen ID Lookup Table** `SCR-xxx` / `W-SCR-xxx` and **Shared Capabilities Registry**), `DEBUG_SCREEN_ID_MAP.csv`, `docs/specs/`, and `~/.gemini/config/rules/screen_id_navigation.md` (when applicable) before running broad filesystem searches.
    - Automatically follows imports and call paths into sibling shared packages (such as `../log_core` when inspecting `FitLog` or `BiteLog`).

- **`REQ-06` — Structured Solution Options with `(Recommended)` Engineering Stewardship**
  - **Description**: Present 2–3 concrete solution options grounded in the actual files discovered, guiding technical quality while respecting user control over product/UX choices.
  - **Acceptance Criteria**:
    - For each option, states in plain language:
      1. **How It Works**: Plain-English summary of the change.
      2. **Blast Radius (Files & Shared Modules Affected)**: Which screens, controllers, services, schemas, or shared packages are touched.
      3. **Trade-Offs & Regression Risk**: Pros, cons, and what existing behavior must be protected/tested.
    - Marks one option `(Recommended)` with a 1-sentence plain-English *"Why"* whenever an option clearly wins on engineering best practices (e.g., reuses an existing `GEMINI.md` Shared Front Door, avoids implicit boolean state flags, reduces regression risk), while staying neutral on purely product/UX preferences.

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
    - Never repeats the full Board in chat; briefly notes what updated on the Board and asks 2–4 focused plain-language questions per turn.

- **`REQ-09` — `/my-*` Renaming Across 3 Separate Plugins & `Gemini-Skills` Git Repository Capture**
  - **Description**: Rename `discuss-design` to `my-discuss-design` and `refactor-audit` to `my-refactor-audit`, keep all three as separate plugins alongside `my-research-resolve`, and capture all code and documentation in `c:\Users\User1\Documents\DevProjects\Gemini-Skills`.
  - **Acceptance Criteria**:
    - Global plugins in `C:\Users\User1\.gemini\config\plugins\` are installed as three distinct plugins:
      1. `my-discuss-design` (skill: `my-discuss-design`, command: `/my-discuss-design`)
      2. `my-research-resolve` (skill: `my-research-resolve`, command: `/my-research-resolve`)
      3. `my-refactor-audit` (skill: `my-refactor-audit`, command: `/my-refactor-audit`)
    - Legacy unprefixed global plugin folders (`discuss-design`, `refactor-audit`) are migrated cleanly so duplicate unprefixed skills do not clutter the slash menu.
    - `c:\Users\User1\Documents\DevProjects\Gemini-Skills` contains the complete source and documentation for all three plugins (`plugins/my-discuss-design/`, `plugins/my-research-resolve/`, `plugins/my-refactor-audit/`), all three specification documents in `docs/specs/`, a root `README.md`, a `.gitignore`, and a `scripts/sync-plugins.ps1` helper script, initialized as a clean Git repository ready to push to GitHub.

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`NFR-01` — Strict Read-Only Boundary During Research & Discussion**
  - **Description**: Prevent premature or unapproved edits to project source code while investigating and discussing solutions.
  - **Acceptance Criteria**:
    - During `/my-research-resolve`, the agent MUST NEVER create, edit, or delete application source code, tests, scripts, or build/config files.
    - Permitted file writes are strictly limited to:
      1. `<appDataDir>/brain/<conversation-id>/research-resolution-board.md`
      2. `<workspace>/docs/specs/<slug>-resolution.md` (when User chooses Wrap-Up Option A)
      3. `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (when User chooses Wrap-Up Option B, followed immediately by `ask_question` approval)

- **`NFR-02` — Progressive Context Disclosure**
  - **Description**: Keep `SKILL.md` concise so long investigation sessions stay fast and context-efficient.
  - **Acceptance Criteria**:
    - Store detailed Markdown templates for the live Board (`references/board-template.md`) and exported workspace Resolution document (`references/resolution-template.md`) inside `skills/my-research-resolve/references/`.

- **`NFR-03` — Cross-Skill Hand-Off Cohesion**
  - **Description**: Ensure the three `/my-*` skills reference each other using their new `/my-*` names and fit together seamlessly with `/plan`.
  - **Acceptance Criteria**:
    - `/my-discuss-design`, `/my-research-resolve`, and `/my-refactor-audit` cross-reference each other by their `/my-*` names in `SKILL.md` and `README.md`.

---

## 5. Domain Knowledge, External Data Sources & References
- **Antigravity Plugin & Skill Loader Rules**:
  - Skill slash-command filtering keys off the `name` field in `skills/<skill-name>/SKILL.md` frontmatter (`name: my-discuss-design`, `name: my-research-resolve`, `name: my-refactor-audit`).
  - Plugin uniqueness keys off `name` in `plugin.json` and the install directory name under `C:\Users\User1\.gemini\config\plugins\<dir>\`.
- **Global Architectural Rules Referenced**:
  - [architecture_guardrails.md](file:///C:/Users/User1/.gemini/config/rules/architecture_guardrails.md)
  - [implementation_protocol.md](file:///C:/Users/User1/.gemini/config/rules/implementation_protocol.md)
  - [screen_id_navigation.md](file:///C:/Users/User1/.gemini/config/rules/screen_id_navigation.md)

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale |
| :--- | :--- | :--- |
| **Dedicated Skill vs. Mode in `discuss-design`** | Dedicated `/my-research-resolve` plugin & skill | Keeps product requirements discovery (`/my-discuss-design`) distinct from code archaeology and technical solution resolution (`/my-research-resolve`). |
| **Slash Command Discoverability** | `/my-*` prefix across 3 separate plugins (`/my-discuss-design`, `/my-research-resolve`, `/my-refactor-audit`) | Typing `/my-` in chat immediately lists all custom workflow skills together while keeping each plugin independently modular as future `/my-*` skills are added. |
| **Investigation Scope** | All 3 modes (Feature change, Bug root-cause, Workflow untangling) | Provides one consistent go-to command whenever starting from existing code reality. |
| **Research Start Behavior** | Trace-First, Then Present | Immediately traces the code path before turn 1 reply so the user sees how the code works and concrete options right away. |
| **Communication Style** | Plain Language + Mermaid Flow + Clickable `file:line` Links | Makes complex code mechanics easy to follow and verify without walls of raw code snippets. |
| **Follow-up Research** | Auto-trace both local code and external technical/SDK docs | Keeps technical option evaluation fluid without pausing for permission on routine SDK/doc lookups. |
| **Wrap-Up Hand-Off** | User's choice at sign-off (`docs/specs/<slug>-resolution.md` vs. direct `implementation_plan.md`) | Supports both saving durable specs for later sessions and transitioning straight into an implementation plan to build immediately. |
| **Git & GitHub Source Repository** | Capture all 3 plugins + specs in `Gemini-Skills` with a sync script to `~/.gemini/config/plugins/` | Gives a single version-controlled Git/GitHub repo for all custom skills and documentation while keeping them live globally across every project. |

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
| 2026-11-18 | `v1.0` | Initial specification created for `my-research-resolve` and the `/my-*` 3-plugin suite in `Gemini-Skills`. |
