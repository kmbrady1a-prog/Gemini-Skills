# Requirements Specification: `flow-project-map` (`/flow-project-map`)

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
In AI-assisted software development, most conversations are independent and single-purpose (one chat per feature, task, or bug rather than sequential continuations of a previous chat). When a fresh conversation starts cold in a project, agents frequently waste tokens and risk breaking project continuity in two ways:
1. **Blind codebase wandering**: Listing directories and opening multiple unrelated code files just to locate where a screen, card, or feature lives.
2. **Spec/doc over-reading**: Rereading unrelated specifications and documentation files in `docs/` to verify project rules and context.

Existing projects and brand-new projects alike need a lightweight, universal, zero-external-tool continuity and routing system—with an automatic safety net so no project is left unconfigured.

### Goals
- Maintain **project-wide continuity** (architecture, conventions, shared modules, screen/feature locations, and documentation routing) across independent, single-purpose conversations.
- Minimize token consumption on session start and task execution by routing agents directly to the exact relevant code files and specification documents.
- Guarantee consistent setup and ongoing accuracy across **any existing or brand-new project** (mobile, web, backend, or non-UI repos) via a globally synced Antigravity plugin and rule.

### Explicit Non-Goals / Deferred Scope
- **Sequential Chat-to-Chat Handoff Logs (`STATE.md`)**: Out of scope; conversations are typically self-contained per feature/task/issue rather than continuations of the previous chat.
- **External Code-Graph Tools / MCP Servers (`Graphify`, `RepoMesh`)**: Evaluated and explicitly declined to keep setup zero-install, stack-agnostic, and free of external runtime/MCP maintenance.
- **Visible Debug Numbers on Every Minor Widget or Popup**: Out of scope; only top-level screens carry standardized IDs (`SCR-001`, `SCR-002`, …). Screen-owned cards/popups are routed through their parent screen's entry in the map.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Any project opened in Antigravity (Windows/macOS/Linux; Flutter/Dart, Android/Kotlin, Web/TypeScript, Python, CLI, or Markdown/skill repos).
- **Stack / Integration Context**:
  - Packaged as a 100% native Antigravity plugin inside the `Gemini-Skills` repository at `plugins/flow-project-map/` (matching the existing `flow-discuss-design`, `flow-research-resolve`, and `flow-refactor-audit` bundle structure) and synced globally to `C:\Users\User1\.gemini\config\plugins\flow-project-map\` via `scripts/sync-plugins.ps1`.
  - Consists of:
    1. A **Global Rule** bundled in the plugin (auto-detects unconfigured workspaces, enforces low-token routing discipline, and governs continuous automatic structural updates).
    2. The **`/flow-project-map` Skill** (`skills/flow-project-map/SKILL.md` + `references/` templates) providing New Project scaffolding, Existing Project scanning, and Health Check / Prune auditing.
  - Manages a standardized **2-file Project Context Kit** inside each target workspace: `GEMINI.md` (workspace root) and `docs/PROJECT_MAP.md`.

### System / Workflow Diagrams

```mermaid
flowchart TD
    Open(["Open Any Project Workspace"]) --> RuleCheck{"Global Rule:\nGEMINI.md & PROJECT_MAP.md\npresent?"}

    RuleCheck -- "No (New or Existing)" --> Prompt["Agent automatically offers\nsetup via /flow-project-map"]
    Prompt --> Mode{"Project State"}
    Mode -- "Brand-New" --> Scaffold["Scaffold starter GEMINI.md\n+ docs/PROJECT_MAP.md"]
    Mode -- "Existing Codebase" --> Scan["One-time scan: detect screens,\nshared modules & docs/specs/"]
    Scan --> Kit
    Scaffold --> Kit

    RuleCheck -- "Yes" --> Kit["2-File Context Kit\n(GEMINI.md + docs/PROJECT_MAP.md)"]

    subgraph Chat["Independent Task Conversation (Feature / Bug / Issue)"]
        Kit --> Lookup["1. Read GEMINI.md + lookup\nScreen ID (SCR-001) / Feature / Doc Index"]
        Lookup --> Target["2. Open ONLY matching code\n& matching spec doc(s)"]
        Target --> StructCheck{"3. Did structure change?\n(new/renamed screen, card,\nshared module, or spec)"}
        StructCheck -- "No (minor fix)" --> Done(["Done — no map churn"])
        StructCheck -- "Yes" --> AutoUpd["4. Auto-update map\n(1-line format, replace stale,\nrespect hard size cap)"]
        AutoUpd --> Done
    end

    Audit(["Periodic Health Check\n/flow-project-map audit"]) -.->|"Verify paths on disk,\nprune bloat & ghosts"| Kit
```

---

## 3. Functional Requirements

- **`MAP-REQ-01` — Plugin Identity, Global Auto-Detection & Routing Rule**
  - **Description**: Package the solution as an Antigravity plugin named `flow-project-map` (`/flow-project-map`) containing a globally active rule that monitors opened workspaces and enforces low-token navigation.
  - **Acceptance Criteria**:
    - Plugin is structured under `plugins/flow-project-map/` (`plugin.json`, `README.md`, `assets/logo.svg`, `skills/flow-project-map/SKILL.md`, `references/`, and global rule definition) and syncs cleanly via `scripts/sync-plugins.ps1`.
    - When an agent starts a conversation in a workspace missing `GEMINI.md` or `docs/PROJECT_MAP.md`, the global rule triggers a concise, automatic offer to initialize the Context Kit via `/flow-project-map`.
    - When both files exist, the global rule instructs the agent to consult `GEMINI.md` and `docs/PROJECT_MAP.md` before running broad directory listings, codebase-wide greps, or opening unrelated `docs/specs/` files.

- **`MAP-REQ-02` — Standardized 2-File Project Context Kit**
  - **Description**: Define a consistent, lightweight two-file structure that lives inside every configured project workspace.
  - **Acceptance Criteria**:
    - **`GEMINI.md`** (workspace root) contains: a brief project summary, tech stack, architectural "Golden Rules" (boundaries, conventions, prohibited shortcuts), and a concise Search Discipline directive pointing to `docs/PROJECT_MAP.md`.
    - **`docs/PROJECT_MAP.md`** contains compact, single-line routing tables for:
      1. **UI Screens & Sub-Views** *(for UI applications)*
      2. **Shared "Front-Door" Modules & Components** (auth, database/API, state, theme, shared dialogs/cards)
      3. **Smart Doc Index** (all specs and key docs)
    - Reference templates for both files are bundled in the skill's `references/` directory so output format is uniform across all projects.

- **`MAP-REQ-03` — Universal Screen ID Standard (`SCR-001`) & Parent-Owned Sub-Views**
  - **Description**: Establish a single cross-application Screen ID standard (`SCR-001`, `SCR-002`, …) that maps UI surfaces directly to their source files and specs without cluttering secondary popups or cards.
  - **Acceptance Criteria**:
    - Top-level screens use the standardized hyphenated format `SCR-001`, `SCR-002`, … (existing ad-hoc numbers are normalized rather than treated as sacred when onboarding).
    - Top-level screens (and complex standalone `SCR-xxx.1` modals) wrap their root UI in a shared `DebugScreenId` (or stack-equivalent) overlay marker styled with a **red background and bright white text**, whose visibility is controlled by a Settings toggle, unless explicitly exempted in project `GEMINI.md`.
    - Each screen row in `docs/PROJECT_MAP.md` maps `Screen ID | Name | Primary UI File | Logic/Data File(s) | Sub-Views (Cards/Modals) | Related Spec`.
    - Screen-owned cards, modals, dialogs, and bottom sheets (e.g., FitLog's Rest Card on `SCR-006`) are listed in the `Sub-Views` column of their parent screen's row—enabling 1-hop file lookup without requiring visible numbers on every card.
    - Shared cards/modals reused across multiple screens are listed once in the **Shared Components** table rather than duplicated under every screen.
    - Optional child IDs (e.g., `SCR-006.1`) are permitted if a complex standalone modal explicitly warrants its own visible identifier.

- **`MAP-REQ-04` — Smart Doc Index ("Read ONLY When...")**
  - **Description**: Provide a trigger-based documentation index inside `docs/PROJECT_MAP.md` so agents stop speculatively reading unrelated specs.
  - **Acceptance Criteria**:
    - Every specification in `docs/specs/` and every key project doc is represented by a single table row containing: `Doc Path | 1-Line Summary | Read ONLY When...`.
    - The `"Read ONLY When..."` column defines explicit task triggers (e.g., *"Touching workout timer or rest-card logic"*) so agents skip all non-matching docs by default.

- **`MAP-REQ-05` — Continuous Automatic Map Updates with 4 Anti-Bloat Guardrails**
  - **Description**: Keep `docs/PROJECT_MAP.md` (and `GEMINI.md` when Golden Rules change) continuously up to date during normal feature/bug conversations without requiring manual user prompts—protected against bloat and drift by four mandatory guardrails.
  - **Acceptance Criteria**:
    - **Guardrail 1 (Structural Changes Only)**: Agents auto-update the map *only* when a structural change occurs (adding, renaming, or deleting a screen, notable card/modal, shared module, spec doc, or Golden Rule)—never on minor bug fixes, styling tweaks, or copy edits.
    - **Guardrail 2 (Strict 1-Line Format & Size Cap)**: Every entry must remain a compact single-line table row (no prose paragraphs or essays). If an update would push a file past its size cap, the agent must compress/prune rather than blindly appending.
    - **Guardrail 3 (Current Truth Only)**: Outdated or renamed entries are replaced or deleted in place; no historical changelog notes are appended to the map.
    - **Guardrail 4 (Verification on Edit)**: Any file path written or updated in `docs/PROJECT_MAP.md` must match an actual path in the workspace.

- **`MAP-REQ-06` — Three Skill Operating Modes (`/flow-project-map`)**
  - **Description**: Support three explicit workflows inside `/flow-project-map` to cover the full lifecycle of any project.
  - **Acceptance Criteria**:
    - **Mode 1 — New Project Scaffold**: On an empty or brand-new project, creates starter `GEMINI.md` and `docs/PROJECT_MAP.md` files tailored to the project type (UI vs. non-UI).
    - **Mode 2 — Existing Project One-Time Scan**: On a populated codebase, performs a single thorough read-only scan of code and `docs/` to draft `GEMINI.md` (merging non-destructively if one exists) and `docs/PROJECT_MAP.md` (assigning `SCR-001`+ IDs, cataloging sub-views, shared modules, and `"Read ONLY When..."` spec entries) and presents a concise summary for user confirmation.
    - **Mode 3 — Health Check / Prune (Audit)**: Checks every file path in `docs/PROJECT_MAP.md` against disk to remove dead/ghost entries, detects newly added unmapped screens or specs, and trims any file exceeding its size budget.

- **`MAP-REQ-07` — Lightweight Reminder Tie-In with Other `/flow-*` Skills**
  - **Description**: Provide a non-intrusive reminder connecting `flow-project-map` with the existing `/flow-*` engineering workflow suite (`flow-discuss-design` and `flow-refactor-audit`).
  - **Acceptance Criteria**:
    - When `/flow-discuss-design` exports a new or revised spec to `docs/specs/`, it includes a brief reminder to ensure the spec's `"Read ONLY When..."` row is added/updated in `docs/PROJECT_MAP.md` (if present).
    - When `/flow-refactor-audit` finishes a Pit-Stop or Deep-Overhaul audit, it includes a brief reminder to run `/flow-project-map` Health Check if files or modules were reorganized.

- **`MAP-REQ-08` — Living Specification Aging, Retention Policy & `/flow-plan` Tie-In**
  - **Description**: Prevent `docs/specs/` from turning into a stale "Spec Graveyard" across iterative cycles by formalizing a Living Spec retention policy and aligning Slice #0 handoffs with `/flow-plan`.
  - **Acceptance Criteria**:
    - Instructs `/flow-project-map` (and Smart Doc Index guidance) to favor evolving **one living specification per app or feature area** in place (with immutable IDs and Revision History) rather than spawning separate per-tweak spec files.
    - Uses `docs/PROJECT_MAP.md`'s Smart Doc Index as the lightweight multi-spec index for larger apps, moves retired/superseded specs to `docs/specs/archive/`, and prunes or updates stale index rows during Mode 3 Health Check.
    - Updates Slice #0 starter checklist (`references/slice-0-checklist.md`) handoff guidance to reference `/flow-plan` (bundling essential Slice #0 setup as Phase 0 on Cycle 1).

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`MAP-NFR-01` — Zero External Dependencies & Stack-Agnostic**
  - **Description**: The entire solution relies solely on native Antigravity plugins, rules, skills, and Markdown files—requiring no external CLIs, Python runtimes, Node packages, or MCP servers.
  - **Acceptance Criteria**:
    - Works identically across Flutter/Dart, Android/Kotlin, Web/TypeScript, Python, and documentation-only repositories with zero per-machine external software installs.

- **`MAP-NFR-02` — Strict Token & Size Ceiling**
  - **Description**: Keep the always-loaded and frequently-consulted files strictly bounded so orientation overhead remains minimal across every conversation.
  - **Acceptance Criteria**:
    - `GEMINI.md` is capped at ~100–120 lines.
    - `docs/PROJECT_MAP.md` uses compact 1-line table rows and triggers pruning/summarization if it grows beyond ~200 lines.

- **`MAP-NFR-03` — Non-Destructive Onboarding & Safe Updates**
  - **Description**: Onboarding an existing project or running Health Check must never destroy existing user-authored instructions or documentation.
  - **Acceptance Criteria**:
    - If `GEMINI.md` already exists in a workspace, `/flow-project-map` preserves all existing user rules and merges/appends only the missing Context Kit / Search Discipline section.
    - Health Check / Prune never deletes application source files or spec files—it only updates `docs/PROJECT_MAP.md` (and `GEMINI.md` if needed).

---

## 5. Domain Knowledge, External Data Sources & References

- **Evaluated & Declined External Tools**:
  - **Graphify** (`https://github.com/Graphify-Labs/graphify`) — Free local Tree-sitter AST code graphing (40+ languages), but requires Python CLI + MCP/rules setup, uses LLM tokens to index Markdown docs, can produce noisy Git diffs, and does not manage project rules or `"Read ONLY When..."` spec routing.
  - **RepoMesh** (`https://repomesh.app/`) — Free local-first Windows/macOS desktop app + MCP server with Git-aware incremental indexing (~20–30% token savings), but core deep graphing is limited to TS/JS, Python, Go, and Java (lacking native Dart/Flutter/Kotlin) and does not manage specs or architectural rules.

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale |
| :--- | :--- | :--- |
| Continuity Model | Project-level continuity for independent task chats (no `STATE.md` handoffs) | User runs one conversation per feature/task/issue and rarely continues chats sequentially. |
| External Tools | Pure native Antigravity plugin (no Graphify or RepoMesh) | Zero install/maintenance friction, works on all languages/apps, and solves both spec over-reading and blind code wandering. |
| Plugin & Command Name | `flow-project-map` (`/flow-project-map`) | Clear, self-explanatory, and aligns with the `/flow-*` suite convention in `Gemini-Skills`. |
| Setup Enforcement | Automatic global rule detection | Guarantees every new or existing project is prompted for setup without relying on manual memory. |
| Screen ID Format & Cards | `SCR-001` (hyphenated) + parent-owned sub-views listed under parent screen row | Clean universal standard across all apps; keeps popups/cards (e.g., Rest Card on `SCR-006`) visually uncluttered while giving 1-hop file lookup. |
| Ongoing Map Updates | Continuous automatic updates + 4 anti-bloat guardrails + Health Check mode | Keeps the map accurate without user intervention while preventing append-only bloat, noisy diffs, and ghost entries. |
| Integration with Other `/flow-*` Skills | Lightweight reminder | Preserves loose coupling across skills while prompting map hygiene after spec exports or refactor audits. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None

### Unconfirmed Assumptions
- Assumed non-UI projects (like `Gemini-Skills` itself or backend/CLI projects) should simply omit the Screen ID table while keeping the **Shared Modules** and **Smart Doc Index** tables.

### Pending Research
- None

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-11-19 | `v1.0` | Initial specification created via `/flow-discuss-design`. |
| 2026-12-03 | `v1.1` | Clarified `MAP-REQ-03` to require a shared `DebugScreenId` overlay wrapper + Settings toggle on top-level screens (and updated `gemini-template.md` / `slice-0-checklist.md` with Layer 3 override guidance and Native Android/Kotlin reminders). |
| 2026-12-14 | `v1.2` | Added `MAP-REQ-08` (Living Specification Aging & Retention Policy, Smart Doc Index multi-spec indexing, archive/prune cleanup, and `/flow-plan` Slice #0 handoff alignment). |
