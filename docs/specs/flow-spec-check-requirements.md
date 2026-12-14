# Requirements Specification: `flow-spec-check` (`/flow-spec-check`)

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
Specs, implementation plans, and code changes routinely fail for two opposite reasons:
1. **Before coding (Author Blindness & Spec Gaps)**: A spec written in a long design chat often feels crystal clear to its author because the conversation's context fills in missing definitions, unstated prerequisites, edge cases, and rejected alternatives. Later, a fresh engineering session or human reader encounters contradictions, undefined terms, YAGNI bloat, or silent UX/error-state gaps.
2. **During and after coding (Silent Drift & Corner-Cutting)**: Once implementation starts, code frequently drifts away from the spec without anyone noticing, or an agent hits a failing linter, type check, or test and takes the cheapest path to "green" by adding suppression comments (`@ts-ignore`, `eslint-disable`, `# noqa`), skipping tests, weakening assertions, or leaving `TODO` stubs—or declares a high-stakes diff "done" on confidence alone without fresh-context adversarial scrutiny or runtime verification.

Projects need a unified, zero-dependency Antigravity plugin that stress-tests specs with zero-history readers, detects spec-to-code drift and quality-bar erosion, subjects high-stakes diffs to adversarial doubt review, and enforces an always-on execution floor across all workspaces.

### Goals
- Stress-test `docs/specs/*-requirements.md` specifications using parallel zero-history read-only **Goldfish** reviewers so ambiguity, missing alternatives, YAGNI bloat, UX-state holes, and hidden contradictions are caught before coding starts.
- Detect bidirectional **spec-vs-code drift** (`Implemented`, `Partial`, `Missing`, `Diverged`, `Built But Unspecified`) and **Execution Floor violations** across real source files and tests, leveraging `docs/PROJECT_MAP.md` for low-token routing.
- Provide an on-demand **Doubt Diff Check** for high-stakes diffs or risky changes using a fresh-context adversarial reviewer biased to disprove safety/correctness claims, paired with a Standing Definition of Done check.
- Enforce a lightweight, always-on **Execution Floor Guard & Verification Discipline** (`rules/AGENTS.md`) across every conversation without bloating the context window.

### Explicit Non-Goals / Deferred Scope
- **Full Codebase Refactoring Audit**: Multi-lens architectural, concurrency, and database refactoring sweeps remain the responsibility of `/flow-refactor-audit`.
- **Interactive Requirements Discovery**: Greenfield or brownfield requirements interviews remain the responsibility of `/flow-discuss-design`.
- **Mandatory External Quality CLIs**: Requiring external binaries (`gitleaks`, `osv-scanner`, `semgrep`, `stryker`) or separate `CONSTRAINTS.md` config files is out of scope; checks rely on native Antigravity tools, `git diff`, and the project's existing test/lint/build commands.
- **Auto-Editing Application Source Code**: `/flow-spec-check` never silently modifies source code or weakens specs; any spec edits require explicit user selection via `ask_question`, and code gaps are handed to `/plan`.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Any workspace opened in Antigravity (Flutter/Dart, Android/Kotlin, Web/TypeScript, Python, Go, Rust, CLI, or Markdown/plugin repositories).
- **Stack / Integration Context**:
  - Native Antigravity plugin bundle at `plugins/flow-spec-check/` inside `Gemini-Skills`, deployed globally via `scripts/sync-plugins.ps1`.
  - Pairs an always-on global rule (`rules/AGENTS.md`, `<= 40` lines, no YAML frontmatter) with the `/flow-spec-check` workflow skill (`skills/flow-spec-check/SKILL.md`) and adapted lens/template references (`references/goldfish-lenses.md`, `references/report-templates.md`).
  - Reuses `docs/PROJECT_MAP.md` (when present) for low-token spec-to-code routing and delegates isolated zero-history reviews to read-only `research` subagents.

### System / Workflow Diagrams

```mermaid
flowchart TD
    Start(["/flow-spec-check Invoked"]) --> Step0["Step 0: Consult docs/PROJECT_MAP.md\n& discover specs / git diff"]
    Step0 --> Route{"Auto-detect or\nask_question Mode?"}

    Route -- "Mode 1: Goldfish Spec Stress-Test" --> M1Sub["Spawn 3 parallel zero-history\nread-only research subagents\n(A/C: spec-only; B: spec + code-reuse only)"]
    M1Sub --> M1Rpt["Write spec_stress_test_report.md\n(Must Fix / Worth Considering /\nIntentional Trade-Offs + Skipped Lenses)"]
    M1Rpt --> M1Ask{"ask_question: Apply\nrevisions, dismiss,\nor More to discuss?"}
    M1Ask -- "Apply" --> SpecEdit["Edit spec preserving immutable IDs\n+ update Revision History"]
    M1Ask -- "More to discuss" --> PauseM1["Pause quietly with brief plain-chat prompt\n(no cards, zero edits); wait for user reply"] --> M1Ask

    Route -- "Mode 2: Spec-vs-Code Drift & Floor" --> M2Check["Verify active REQ/NFR criteria\nagainst real code/tests +\nFloor Guard diff/repo scan"]
    M2Check --> M2Rpt["Write spec_drift_report.md\n(Implemented / Partial / Missing /\nDiverged / Built But Unspecified)"]
    M2Rpt --> M2Ask{"ask_question: Sync spec,\nhand gaps to /plan, keep report,\nor More to discuss?"}
    M2Ask -- "Sync Spec" --> SpecEdit
    M2Ask -- "More to discuss" --> PauseM2["Pause quietly with brief plain-chat prompt\n(no cards, zero edits); wait for user reply"] --> M2Ask

    Route -- "Mode 3: High-Stakes Doubt Diff" --> M3Sub["Spawn fresh-context adversarial\nDoubt reviewer (ARTIFACT + CONTRACT,\nno CLAIM/reasoning bias)"]
    M3Sub --> M3DoD["Run Standing Definition of Done\n+ Floor Guard check"]
    M3DoD --> M3Rpt["Write doubt_diff_report.md\nwith classified findings & verdict"]
    M3Rpt --> M3Ask{"ask_question: Hand to /plan,\nkeep report, or More to discuss?"}
    M3Ask -- "More to discuss" --> PauseM3["Pause quietly with brief plain-chat prompt\n(no cards, zero edits); wait for user reply"] --> M3Ask

    AlwaysOn(["Always-On Global Rule:\nrules/AGENTS.md"]) -.->|"Enforces Floor Guard,\nEvidence-Before-Done,\nStop-the-Line & Thin Slices"| Exec(["All Coding Conversations"])
```

---

## 3. Functional Requirements

- **`SPEC-REQ-01` — Plugin Identity, Bundle Layout & Manifest Hygiene**
  - **Description**: Package `/flow-spec-check` as a standard Antigravity plugin under `plugins/flow-spec-check/` following all `Gemini-Skills` manifest and asset conventions.
  - **Acceptance Criteria**:
    - `plugins/flow-spec-check/plugin.json` contains only allowed top-level keys (`name`, `displayName`, `version`, `description`, `logo`, `suggestedPrompts`), with `"name": "flow-spec-check"`, `"displayName": "Flow Spec Check"`, `"version": "0.1.0"`, and `"logo": "assets/logo.svg"`.
    - `plugins/flow-spec-check/assets/logo.svg` is a `128x128` SVG matching the dark rounded-tile style (`>=10%` transparent margin around `[14..114]`) with an emerald/gold verification shield and checklist/magnifying-glass motif.
    - `plugins/flow-spec-check/README.md` documents the 3 operating modes, the always-on Floor Guard rule, and the exact plugin folder tree.

- **`SPEC-REQ-02` — Always-On Execution Floor Guard & Verification Discipline (`rules/AGENTS.md`)**
  - **Description**: Provide a compact, globally active rule enforcing non-negotiable quality-floor and verification habits across every coding session.
  - **Acceptance Criteria**:
    - Encodes **Floor Guard**: never silently add lint/type suppressions (`@ts-ignore`, `eslint-disable`, `// ignore:`, `# noqa`), skip or delete tests, weaken assertions, or leave unimplemented `TODO` stubs to reach green; explicit user approval is required for any unavoidable exception.
    - Encodes **Evidence-Before-Done** (Standing Definition of Done): verify changes by running relevant tests, linter, and build checks and citing observed tool output—never claiming "looks right"—and strip temporary debug logs and dead commented-out code.
    - Encodes **Prove-It Bug Fixes & Stop-the-Line Debugging**: reproduce bugs in testable logic with a failing test first, and halt new feature edits immediately when a build or test turns red until restored to green.
    - Encodes **Thin Vertical Slices**: work in small verifiable increments and never auto-commit unless the user asks.
    - Includes a compact 4-row **Anti-Rationalization Guard** countering common excuses for skipping checks or silencing errors.

- **`SPEC-REQ-03` — Step 0 Low-Token Discovery & 3-Mode Routing**
  - **Description**: Orient quickly in any workspace before running checks and route clearly to the right operating mode.
  - **Acceptance Criteria**:
    - Step 0 checks `<user_information>` (the Antigravity runtime metadata block identifying active workspace paths) for an active workspace, consults `docs/PROJECT_MAP.md` first (when present) before scanning directories, and locates target `docs/specs/*-requirements.md` files or recent `git diff` / working-tree changes.
    - Auto-detects the intended mode from the user's request or presents a clear `ask_question` selector across Mode 1 (Goldfish Spec Stress-Test), Mode 2 (Spec-vs-Code Drift & Floor Check), and Mode 3 (High-Stakes Doubt Diff Check).

- **`SPEC-REQ-04` — Mode 1: Parallel Zero-History Goldfish Spec Stress-Test**
  - **Description**: Evaluate a target specification with 3 parallel, isolated, read-only `research` subagents representing distinct critical lenses.
  - **Acceptance Criteria**:
    - Spawns 3 parallel read-only `research` subagents with zero parent conversation history or author assumptions:
      - **Goldfish A (Comprehension & Self-Containment Reader)** and **Goldfish C (Blind-Spot, UX-State & Contradiction/TRIZ Critic)** receive **only** the target spec file path (no codebase search).
      - **Goldfish B (Contrarian / YAGNI & Alternatives Critic)** receives the target spec file path plus read-only code/module search segmented exclusively to implementation files and shared Front-Door modules (explicitly excluding `docs/specs/*`, `README.md`, and conversation rationale logs) to catch YAGNI and reuse opportunities without leaking author bias.
      - *(Note on specific lenses)*: Goldfish A audits *Paraphrase First*, undefined project terms, unstated prerequisites, and vague hand-waving; Goldfish B audits root-problem focus, unnecessary complexity, premature abstractions, repo reuse, and documented Alternatives Considered; Goldfish C audits unmitigated security/scaling/concurrency risks, missing UX/error/empty/offline states, and TRIZ false compromises/contradictions.
    - Handles subagent failure gracefully: if 1 or 2 subagents fail or time out, synthesizes completed lenses and records missing lenses under **Skipped / Incomplete Lenses**; if all 3 fail, halts and reports the failure instead of recommending spec changes on an empty report.

- **`SPEC-REQ-05` — Mode 1 Synthesis Report & Interactive Revision Gate**
  - **Description**: Consolidate Goldfish findings into a plain-English, prioritized report artifact and let the user pick which revisions to apply.
  - **Acceptance Criteria**:
    - Writes `<appDataDir>/brain/<conversation-id>/spec_stress_test_report.md` (`UserFacing: true`) grouping findings into **Must Fix**, **Worth Considering**, and **Intentional Trade-Offs**, plus **Paraphrase Check**, **Skipped / Incomplete Lenses** (if any), and concrete recommended edits.
    - Presents clickable `ask_question` options to apply all *Must Fix* items, apply selected items, dismiss/keep the report only without editing the spec, or **`More to discuss`** (which emits a brief plain-chat prompt with no `ask_question` cards and zero spec edits, waits for the user's free-text reply, discusses freely, and returns to the revision gate or exits cleanly).

- **`SPEC-REQ-06` — Mode 2: Spec-vs-Code Drift & Floor Check**
  - **Description**: Audit whether actual code and tests match the active specification and whether any Floor Guard violations exist.
  - **Acceptance Criteria**:
    - Consults `docs/PROJECT_MAP.md` first (when present) to jump directly to relevant screens, shared front doors, and tests.
    - Verifies every active `REQ-*` and `NFR-*` Acceptance Criterion against current source files and tests, classifying each as `Implemented`, `Partial`, `Missing`, `Diverged`, or `Built But Unspecified`.
    - Runs a **Floor Guard** scan over recent diffs or target modules, flagging new suppressions (`@ts-ignore`, `eslint-disable`, `// ignore:`, `# noqa`), skipped/deleted tests, weakened assertions, empty `catch` blocks, or `TODO` stubs.
    - Writes `<appDataDir>/brain/<conversation-id>/spec_drift_report.md` (`UserFacing: true`) and presents clickable `ask_question` next steps: hand code gaps to `/plan`, sync spec to match reality, keep report only, or **`More to discuss`** (which emits a brief plain-chat prompt with no `ask_question` cards and zero spec edits or `/plan` hand-off, waits for the user's free-text reply, discusses freely, and returns to the gate or exits cleanly).

- **`SPEC-REQ-07` — Mode 3: High-Stakes Doubt Diff Check**
  - **Description**: Subject a risky diff, migration, auth change, or critical claim to an adversarial fresh-context doubt review and Definition of Done verification.
  - **Acceptance Criteria**:
    - Extracts the smallest reviewable **ARTIFACT** (targeted diff/function) and **CONTRACT** (spec requirements/constraints it must satisfy), stripping out `CLAIM`s (the parent agent's unverified assertions/rationales of correctness) and parent reasoning so the reviewer is not biased toward agreement.
    - Spawns a fresh-context read-only `research` subagent with an adversarial prompt biased to **disprove** safety, concurrency, invariant, and edge-case assumptions ("find issues or state explicitly none were found after thorough examination"). If the Doubt subagent fails or times out, records the coverage gap explicitly and halts instead of issuing a `Ready to Proceed` verdict.
    - Reconciles reviewer findings against real code (`Contract Misread`, `Valid + Actionable`, `Valid Trade-Off`, `Noise`), verifies Standing Definition of Done + Floor Guard checks, and writes `<appDataDir>/brain/<conversation-id>/doubt_diff_report.md` (`UserFacing: true`) with a clickable `ask_question` next-step gate (when `Valid + Actionable` findings or failed DoD/Floor gates remain) offering to hand fixes to `/plan`, accept trade-offs & keep report, or **`More to discuss`** (emitting a brief plain-chat prompt with no cards and zero edits/hand-offs, waiting for free-text reply, then returning to the gate or exiting cleanly).

- **`SPEC-REQ-08` — Non-Destructive Spec Revisions & Traceability Preservation**
  - **Description**: Protect requirement ID stability and unresolved decision tracking whenever Mode 1 or Mode 2 updates a specification file.
  - **Acceptance Criteria**:
    - Existing `REQ-*` and `NFR-*` IDs are never renumbered or deleted silently; removed items remain struck-through with deprecation notes, added items receive the next sequential unused ID, and modified items keep their original ID.
    - Preserves unresolved items in the target spec's *Open Questions / Unconfirmed Assumptions / Pending Research* section (when present, regardless of section number) and appends the date, version increment, and summary of applied `/flow-spec-check` updates to the spec's *Revision History* section.

- **`SPEC-REQ-09` — Iterative Mode 2 Convergence Split & Unverified-Checkbox Rule**
  - **Description**: Support iterative screen-by-screen cycles in Mode 2 by distinguishing accidental implementation gaps from intentional live evolution and treating existing `[x]` slice checkboxes as unverified claims until checked against real code.
  - **Acceptance Criteria**:
    - Mode 2 treats any `[x]` slice/requirement checkboxes in `docs/specs/*-requirements.md` strictly as unverified claims and verifies actual source files and tests before confirming satisfaction (recognizing explicit `(automated checks + user visual confirmation)` annotations for non-automatable visual/device UI criteria once automated checks are verified).
    - Explicitly splits Mode 2 discrepancies into **Real Gaps to Fix** (missed/broken requirements or Floor Guard violations -> hand off to `/flow-plan` or `/flow-debug`) vs. **Intentional Evolution** (live tweaks accepted by the user -> 1-click living-spec sync & verified slice checkbox update preserving immutable IDs per `SPEC-REQ-08`).

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`SPEC-NFR-01` — Read-Only Assessment Default & Artifact Isolation**
  - **Description**: Never alter workspace source code, tests, or specs during assessment; limit outputs to report artifacts until the user explicitly approves a spec revision.
  - **Acceptance Criteria**:
    - During assessment in Modes 1, 2, and 3, only report artifacts inside `<appDataDir>/brain/<conversation-id>/` may be written.
    - Application source files and tests are never modified by `/flow-spec-check`; implementation fixes are always handed to `/plan` after explicit user choice.

- **`SPEC-NFR-02` — Zero-History Goldfish Isolation & Anti-Sycophancy**
  - **Description**: Ensure reviewers evaluate specs and diffs purely on the text and code in front of them without inheriting the author's confirmation bias.
  - **Acceptance Criteria**:
    - Subagent prompts explicitly forbid assuming unstated context or accepting vague assurances, prohibit conversational filler/sycophancy, and require citing exact section headings, line ranges, or file paths for every finding.

- **`SPEC-NFR-03` — Global Rule Size Cap & Plain-Markdown Hygiene**
  - **Description**: Keep the always-loaded global rule ultra-lean so it adds minimal token overhead to every conversation.
  - **Acceptance Criteria**:
    - `plugins/flow-spec-check/rules/AGENTS.md` contains **no YAML frontmatter (`---`)** and stays strictly **<= 40 lines** (target ~28–35 lines).

- **`SPEC-NFR-04` — Stack-Agnostic & Zero External Dependencies**
  - **Description**: Operate reliably across any programming language, test runner, or OS supported by Antigravity without requiring third-party CLIs.
  - **Acceptance Criteria**:
    - Skill workflows use native Antigravity tools (`read_file`, `write_file`, `edit_file`, `run_command`, `invoke_subagent`, `ask_question`) and standard repository inspection (`git status`, `git diff`, project test/lint commands).

- **`SPEC-NFR-05` — Open-Source Attribution & License Compliance**
  - **Description**: Preserve clear provenance and license notices for adapted open-source prompts, rubrics, and checklists.
  - **Acceptance Criteria**:
    - `plugins/flow-spec-check/skills/flow-spec-check/references/goldfish-lenses.md` and `report-templates.md` include explicit attribution to `google/elephant-goldfish-model` (Apache 2.0) and `addyosmani/agent-skills` (MIT).

---

## 5. Domain Knowledge, External Data Sources & References

- **Adapted Open-Source Frameworks**:
  - **Google Elephant-Goldfish Model (`google/elephant-goldfish-model`)** (`https://github.com/google/elephant-goldfish-model`, Apache License 2.0): Source of the Goldfish isolation protocol, *Comprehension* (`agents/comprehension.md` — Paraphrase First & undefined-concept audit), *Zoom Out* (`agents/zoom_out.md` & `zoom-out-standard.md` — YAGNI, anti-weeds, codebase reuse), *Design Critic* (`agents/design_critic.md` & `feature-spec-standard.md` — Alternatives Rule, risks, limits), *Inventive Catalyst* (`agents/inventive_catalyst.md` — TRIZ false-compromise/contradiction analysis), and *Drift Report* (`skills/egm-drift-report/SKILL.md` — spec-to-code discrepancy taxonomy).
  - **Addy Osmani Agent Skills (`addyosmani/agent-skills`)** (`https://github.com/addyosmani/agent-skills`, MIT License): Source of the *Execution Floor* & anti-suppression guard (`skills/constraint-driven-development/SKILL.md`), *Standing Definition of Done* (`references/definition-of-done.md`), and *Doubt-Driven Development* (`skills/doubt-driven-development/SKILL.md` — CLAIM/ARTIFACT+CONTRACT extraction, adversarial disproof framing, and reconciliation precedence).

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rejected Alternative(s) & Trade-Offs | Rationale |
| :--- | :--- | :--- | :--- |
| Plugin Scope & Name | Single `flow-spec-check` (`/flow-spec-check`) plugin bundling 3 modes + always-on rule | Three separate plugins (rejected: fractures spec-to-code lifecycle across separate commands) | Keeps spec stress-testing, drift detection, and doubt diff checks under one slash command while enforcing the Execution Floor globally. |
| Parallel Reviewer Count (Mode 1) | 3 parallel Goldfish `research` subagents (Comprehension, Contrarian/YAGNI, Blind-Spot/TRIZ) | 1 combined reviewer (rejected: conflates comprehension with YAGNI/risk and drops critical perspectives); trade-off: higher subagent token cost per stress-test | Balances breadth across clarity, scope simplicity, and risk discovery without redundant overlap. |
| Spec Isolation Discipline | Spec-only for Goldfish A/C; code-reuse-only search (excluding `docs/specs/*`/`README.md`) for Goldfish B; isolated `ARTIFACT + CONTRACT` for Mode 3 | Passing full conversation context or letting all Goldfish read `docs/specs/*` (rejected: leaks author bias and induces sycophancy) | Prevents reviewers from inheriting parent assumptions while still catching repo reuse. |
| Global Rule Size | Strict `<= 40` lines, plain Markdown, no YAML frontmatter | Folding into `flow-refactor-audit/rules/AGENTS.md` or exceeding 40 lines (rejected: weakens modularity or bloats unrelated sessions) | Complies with `Gemini-Skills` rule hygiene with minimal context overhead. |
| Spec Revision Safety | Clickable `ask_question` approval + immutable ID rules + heading-based section updates | Auto-applying fixes or hardcoding `Section 7/8` numbers (rejected: risks unapproved edits and breaks on specs with different section numbers) | Prevents unapproved edits to `docs/specs/` and preserves traceability across all `/flow-*` specs. |
| Report Gate Discussion Off-Ramp | Add `More to discuss` (quiet pause returning to gate or clean exit) across Modes 1–3 | Only offering Apply/Hand-to-`/plan`/Dismiss (rejected: forces immediate edit/plan commitment before discussing findings) | Lets the user pause quietly to talk through findings or trade-offs before editing specs or handing off to `/plan`. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None

### Unconfirmed Assumptions
- Assumes Mode 1 Goldfish B can search implementation files and shared modules read-only (excluding `docs/specs/*` and `README.md`) via the built-in `research` subagent type, while Goldfish A and C inspect only the target spec path.

### Pending Research
- None

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-11-30 | `v1.0` | Initial specification created for `/flow-spec-check` (`SPEC-REQ-01`..`08`, `SPEC-NFR-01`..`05`). |
| 2026-12-04 | `v1.1` | Updated `SPEC-REQ-05`, `SPEC-REQ-06`, `SPEC-REQ-07`, and workflow diagram to add `More to discuss` (quiet pause) to Mode 1, Mode 2, and Mode 3 report gates. |
| 2026-12-04 | `v1.2` | Applied Goldfish Mode 1 Must-Fix revisions (`SC-02`, `SC-06`, `SC-09`..`SC-11`): fixed `Pause` diagram loops (including Mode 3), segmented Goldfish B search away from `docs/specs/*` with total-failure handling, replaced hardcoded `Section 7/8` in `SPEC-REQ-08` with heading-based references, defined `<user_information>` and `CLAIM` inline, and added rejected alternatives to Section 6. |
| 2026-12-14 | `v1.3` | Added `SPEC-REQ-09` (Iterative Mode 2 Convergence Split: Real Gaps -> `/flow-plan` vs. Intentional Evolution -> 1-click living-spec sync, plus unverified `[x]` checkbox verification rule). |
| 2026-12-14 | `v1.4` | Updated `SPEC-REQ-09` per `flow-plan-requirements.md` Goldfish review (`SC-12`) so Mode 2 recognizes explicit `(automated checks + user visual confirmation)` annotations on non-automatable UI criteria. |
