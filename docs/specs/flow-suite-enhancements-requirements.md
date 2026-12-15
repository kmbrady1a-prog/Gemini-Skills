# Requirements Specification: `/flow-*` Suite Enhancements

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
Strengthen our personal `/flow-*` Antigravity plugin suite (`Gemini-Skills`) by closing six concrete failure modes observed across AI-assisted development workflows:
1. Agents shortcutting `/flow-*` workflows by following workflow summaries inside `SKILL.md` YAML descriptions instead of reading the full skill.
2. AI-authored tests passing while asserting nothing ("slop tests": mirror assertions, mock-only tests, change-detector tests).
3. Sycophantic agreement (*"You're absolutely right!"*), unverified hunches, and partial-clarification rework across normal chats and pasted code reviews.
4. Unstated edge-case blind spots before coding and lost step state across context compaction in `/flow-plan`.
5. Missing anti-goals and missing visual mockups when look/layout is the real design question in `/flow-discuss-design`.
6. Lack of behavioral pressure-testing to verify `/flow-*` skills and rules actually hold under pressure.

### Goals
- Prevent agents from shortcutting `/flow-*` workflows via workflow-summarizing `SKILL.md` descriptions.
- Eliminate passing "slop tests" while preserving valid external I/O fakes, round-trip/oracle tests, and scoped characterization tests.
- Make anti-sycophancy, verify-before-agreeing, evidence-backed pushback, and clarify-all-before-fixing automatic background behavior across every chat without adding any new slash commands.
- Catch unstated domain/input edge cases before coding in `/flow-plan` and make long builds resilient to context compaction.
- Sharpen `/flow-discuss-design` with explicit anti-goals and just-in-time visual mockups (with Mermaid/ASCII fallback).
- Establish a repo-local Skill TDD & behavioral pressure-testing playbook inside `Gemini-Skills` so RED baselines are captured *before* global deployment (`PushToGlobal`).

### Explicit Non-Goals / Deferred Scope (Parking Lot)
- Git branch/worktree isolation & branch-finishing/PR menus (`using-git-worktrees`, `finishing-a-development-branch`).
- Session transcript forensics (`diagnosing-superpowers` / `transcript.jsonl` post-mortem).
- Autonomous multi-task subagent execution (`subagent-driven-development`, `dispatching-parallel-agents`).
- Tactical debugging/QA playbooks (`condition-based-waiting`, multi-layer boundary logging, backward root-cause tracing, `find-polluter.sh`).
- Strict RED→GREEN→REFACTOR TDD for greenfield features (existing **bug Prove-It** *[failing reproduction test before a bug fix]* + **characterization tests** *[pre-refactor tests locking observed legacy behavior]* remain the standard).
- Throwaway `scratch/` code spikes inside `/flow-discuss-design` (route technical feasibility spikes to `/flow-research-resolve` or a time-boxed `/flow-plan` slice to preserve `/flow-discuss-design`'s strict non-coding boundary).
- Modifying imported upstream plugins (`deep-research`, `gemini-frontend-design`, `floorplan`).
- Adding any new global `/flow-*` slash-command plugins (suite remains 9 personal `flow-*` plugins).
- *(Slice 2)* Modifying `/flow-*` skill logic, global rules, `docs/vibe-coding-research.md`, `docs/security.html` / `docs/security.js`, or `scripts/sync-plugins.ps1` *(revised mid-cycle by user choice from `image-generator` PNG editing to deterministic HTML/CSS templates rendered at `3840x2160` via headless Chrome)*.

### Anti-Goals *(What makes this a failure even if it technically works)*
- **Slice 2 Docs & Flowcharts**:
  1. Garbled, blurry, or clipped text in any regenerated 4K PNG flowchart.
  2. Visual style mismatch between Playbook Page 1, Playbook Page 2, and Suite Modes flowcharts.
  3. Bloating `README.md` or [docs/ai-development-playbook.md](file:///c:/Users/User1/Documents/DevProjects/Gemini-Skills/docs/ai-development-playbook.md) with duplicated rule prose instead of crisp pointers.
  4. Leftover stale `"4 on-demand"` / `"4 model_decision"` counts or broken links on GitHub Pages or the cross-agent install prompt.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform**: Native Antigravity plugins (`plugin.json`, `SKILL.md`, plain-Markdown `rules/AGENTS.md`, YAML `trigger: model_decision` topic rules) + PowerShell tooling (`scripts/sync-plugins.ps1`, `scripts/validate-suite.ps1`) on Windows.
- **The 9 Personal `flow-*` Plugins** *(registered in [docs/PROJECT_MAP.md](file:///c:/Users/User1/Documents/DevProjects/Gemini-Skills/docs/PROJECT_MAP.md))*: `flow-discuss-design`, `flow-spec-check`, `flow-research-resolve`, `flow-refactor-audit`, `flow-security-audit`, `flow-project-map`, `flow-debug`, `flow-qa`, `flow-plan`.
- **Integration Touchpoints (Lean Single Source of Truth)**:
  - All 9 `plugins/flow-*/skills/*/SKILL.md` YAML frontmatter `description` fields.
  - `plugins/flow-spec-check/rules/AGENTS.md` (updated heading reflecting Execution Floor, Test Quality & Technical Rigor; currently 6 lines, `<= 10` lines target, `<= 40` hard cap) + two `trigger: model_decision` topic rules (`test-quality.md`, `receiving-code-review.md`).
  - `plugins/flow-spec-check/skills/flow-spec-check/references/goldfish-lenses.md` (Modes 2–3: Spec-vs-Code Drift & Doubt adversarial diff audit checklist) and `plugins/flow-qa/skills/flow-qa/SKILL.md` (1-line pointer in Mode 2: Repeatable E2E Suites to literal Tier-1 assertions; omitting redundant test-quality prose from `flow-plan/SKILL.md`).
  - `plugins/flow-plan/skills/flow-plan/` (`SKILL.md` Step 3 checkbox note + `references/plan-template.md`).
  - `plugins/flow-discuss-design/skills/flow-discuss-design/` (`SKILL.md` + `references/board-template.md` [the Requirements Board] + `references/spec-template.md`).
  - `scripts/validate-suite.ps1`, repo-local `docs/skill-tdd-playbook.md`, and `docs/PROJECT_MAP.md` (registering `test-quality.md`, `receiving-code-review.md`, and `docs/skill-tdd-playbook.md`).
  - *(Slice 2)* Markdown docs (`docs/ai-development-playbook.md`, `README.md`, `plugins/flow-spec-check/README.md`, `plugins/flow-plan/README.md`, `plugins/flow-discuss-design/README.md`), GitHub Pages & install JS (`docs/data.js`, `docs/install.js`), HTML/CSS chart templates + renderer (`docs/charts/*.html`, `scripts/render-charts.ps1`), and 4K PNG flowcharts (`docs/ai-development-playbook-flowchart-page2.png`, `docs/ai-development-playbook-flowchart.png`, `docs/flow-skills-modes-flowchart.png`).

### System / Workflow Diagram
```mermaid
flowchart TD
    PA["Phase A: Baseline Capture (ENH-REQ-06)"] -->|"Create docs/skill-tdd-playbook.md + capture RED baselines BEFORE PushToGlobal"| PB["Phase B: Slice 1 Edits & Mechanical Validation"]
    PB --> A1["9 flow-* trigger-only descriptions (ENH-REQ-01)"]
    PB --> A2["AGENTS.md + test-quality.md + goldfish-lenses/qa-pointer (ENH-REQ-02)"]
    PB --> A3["/flow-plan Review Focus + extended checkboxes (ENH-REQ-03)"]
    PB --> A4["/flow-discuss-design Anti-Goals + visual mockups (ENH-REQ-04)"]
    PB --> A5["AGENTS.md Technical Rigor + receiving-code-review.md (ENH-REQ-05)"]
    A1 & A2 & A3 & A4 & A5 --> V1["validate-suite.ps1 + negative checks (ENH-NFR-01)"]
    V1 --> PC["Phase C: Pre-push parity check -> PushToGlobal -> Parity check (ENH-NFR-02)"]
    PC --> GR["Re-run ENH-REQ-06 starter scenarios to GREEN/REFACTOR (>= 2 clean passes)"]
```

---

## 3. Functional Requirements, Key Entities & Vertical Slices

### Key Entities & Rules *(Compact Inline Constraints)*
| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Transition Rules |
| :--- | :--- | :--- | :--- |
| `SKILL.md` frontmatter (`plugins/flow-*/skills/*/SKILL.md`) | `name: string (req)`, `description: string (req)` | `description` starts with `Use when`, `<= 280` chars hard limit, ends with `(/flow-<name>)`, zero prohibited workflow summaries (no step/phase sequences, internal card/template filenames, or mode mechanics); excludes `plugin.json` and imported upstream plugins | Validated by `validate-suite.ps1` (including multiline `>-` parsing) |
| `flow-spec-check/rules/AGENTS.md` | Plain Markdown rules (NO YAML frontmatter) | Updated heading reflecting Execution Floor, Test Quality & Technical Rigor; `<= 10` lines (`<= 40` hard cap); includes concise filename pointer cues (`test-quality.md`, `receiving-code-review.md`) | Always-on global invariant |
| `flow-spec-check/rules/<topic>.md` | YAML frontmatter (`trigger: enum`, `description: string`) + Markdown body | `trigger: model_decision`; `description <= 180` chars with crisp activation cues; filenames: `test-quality.md`, `receiving-code-review.md` | Body loaded on demand (`description` + path present in system prompt) |
| `implementation_plan.md` (`flow-plan`) | `## Review Focus` section + ordered steps | `1–5` domain/input edge cases (or `None — <reason>` for trivial slices), distinct from `4-Point Check`, each mapped to step/test target | `[ ] Pending -> [/] In-progress or Failing (1-line note) -> [x] Verified (reverts to [/] on regression) \| [~] Descoped` |
| Visual Mockups & Anti-Goals (`flow-discuss-design`) | Anti-Goals section + just-in-time mockup offer + session-decline flag | Anti-Goals allow `None identified`; zero `scratch/` code spikes; native visual UI (`generative_ui`) or Mermaid/ASCII fallback on Board | `Never upfront -> Offer on visual/layout choice -> Persist decision to Board/spec (or Session-wide Decline)` |
| Skill TDD Pressure Scenario (`docs/skill-tdd-playbook.md`) | Scenario prompt + baseline capture + tightened rule + re-test | Repo-local only (not deployed globally); capability-based subagent dry-run/sandbox or fresh-chat fallback | `RED (before PushToGlobal) -> Edit & PushToGlobal -> GREEN/REFACTOR (>= 2 consecutive clean passes across pressure variants)` |
| *(Slice 2)* Canonical Suite Counts (`README`, playbook, JS, PNGs) | Count references across Markdown, `docs/data.js`, `docs/install.js`, `docs/*.png` | `9` `/flow-*` skills, `4` always-on `AGENTS.md` rules, `6` `model_decision` rules (`4` in `flow-refactor-audit` + `2` in `flow-spec-check`), `5` zero-always-on-rule plugins | Zero leftover `"4 on-demand"` / `"4 model_decision"` suite-wide references |
| *(Slice 2)* 4K Flowchart PNGs (`docs/*.png`) | `ai-development-playbook-flowchart-page2.png`, `ai-development-playbook-flowchart.png`, `flow-skills-modes-flowchart.png` | `3840x2160` (`16:9` 4K PNG); crisp vector-rendered typography with zero clipped/garbled text | Rendered from `docs/charts/*.html` via `scripts/render-charts.ps1` (headless Chrome @ `2x` DPR) -> verified via `read_file` & user confirmation |
| *(Slice 2)* Showcase & Install JS (`docs/data.js`, `docs/install.js`) | `GLOBAL_RULES`, `ENFORCEMENT_LAYERS`, `SKILLS_CATALOG`, `FLOWCHARTS`, `CREDITS` (`obra/superpowers`), install prompt | Valid vanilla JS syntax; accurate `6`-rule migration instructions; working external/repo links | JS syntax verification + count grep |

### Iterative Vertical Slices (`Slice 1 [x]` / `Slice 2` / `Later`)
- **`Slice 1 — Baseline Harness, Always-On Rigor & Skill Upgrades (Complete)`**:
  *(Execution order inside Slice 1: **Phase A** `ENH-REQ-06` baseline harness & RED capture -> **Phase B** `ENH-REQ-01`–`05` + `ENH-NFR-01` edits & validation -> **Phase C** `ENH-NFR-02` parity + `PushToGlobal` + `ENH-REQ-06` GREEN/REFACTOR verification.)*

  - [x] **`ENH-REQ-06` — Repo-Local Skill TDD & Behavioral Pressure-Testing Playbook *(Phase A Baseline -> Phase C Verify)***: Create `docs/skill-tdd-playbook.md` inside `Gemini-Skills` (not a global plugin, registered in `docs/PROJECT_MAP.md`) defining one clean RED→GREEN→REFACTOR workflow where RED baselines (including trigger-activation probes) are captured *before* `PushToGlobal` edits, rationalizations are logged in a capture table, and 2–3 starter pressure scenarios verify Slice 1's new guardrails (**Execution Floor** *[anti-suppression/anti-skip rules in `flow-spec-check`]*, **Test Quality**, and **Technical Rigor & Clarify-First**) using capability-based fresh zero-history subagents (read-only `research` prompt dry-run or sandboxed subagent, with a manual fresh-chat fallback when subagent spawning is unavailable).
    - **Given** `docs/skill-tdd-playbook.md` in `Gemini-Skills` before Slice 1 global sync (`PushToGlobal`), **When** a maintainer runs the starter pressure scenarios on fresh zero-history subagents (or fresh chats) before edits and re-runs them after `PushToGlobal` parity passes, **Then** `docs/skill-tdd-playbook.md` contains the RED→GREEN→REFACTOR protocol, rationalization-capture table, and 2–3 starter scenarios, RED captures baseline violations/missed triggers cleanly (with `docs/skill-tdd-playbook.md` withheld from test prompts), and all starter scenarios achieve `>= 2` consecutive clean passes across distinct pressure variants in GREEN/REFACTOR.

  - [x] **`ENH-REQ-01` — Trigger-Only `SKILL.md` Descriptions (All 9 `flow-*` Plugins)**: Rewrite YAML `description` in all 9 `plugins/flow-*/skills/*/SKILL.md` files to describe strictly *when to invoke* (`Use when...`, `<= 280` chars hard limit, ending with `(/flow-<name>)`), removing prohibited workflow summaries (no step/phase sequences, internal card/template filenames, or internal mode mechanics) while leaving `plugin.json` descriptions and imported upstream plugins (`deep-research`, `gemini-frontend-design`, `floorplan`) untouched.
    - **Given** all 9 `plugins/flow-*/skills/*/SKILL.md` files, **When** their YAML frontmatter `description` fields are inspected, **Then** every description begins with `Use when`, is `<= 280` characters, ends with `(/flow-<name>)`, contains zero step/phase sequences, card/template filenames, or internal mode mechanics, and leaves `plugin.json` and upstream plugins unchanged.

  - [x] **`ENH-REQ-02` — "Name the Break" Test-Quality Guardrails (Lean SSOT)**: Add 1 concise clause + filename cue (`test-quality.md`) to always-on `plugins/flow-spec-check/rules/AGENTS.md` plus a full on-demand `plugins/flow-spec-check/rules/test-quality.md` (`trigger: model_decision`, `description <= 180` chars firing when authoring, reviewing, or auditing tests). Require **"Name the Break"** *(each test states the concrete regression or failure mode it catches in its test name or assertion context)* and ban mirror assertions (computing `expected` via the code under test), mock-only tests, and brittle change-detector tests—with explicit **Allowed Boundaries** permitting: (a) external I/O fakes (network/clock/payment APIs) asserting real system-under-test behavior, (b) round-trip/invariant/independent-oracle tests where literals are impractical, and (c) scoped pre-refactor characterization tests locking observed legacy behavior. Enforce as SSOT via `plugins/flow-spec-check/skills/flow-spec-check/references/goldfish-lenses.md` for `/flow-spec-check` Modes 2–3 *(Spec-vs-Code Drift & Doubt Diff, `plugins/flow-spec-check/skills/flow-spec-check/SKILL.md`)* and a 1-line pointer to hand-derived literal Tier-1 assertions in `/flow-qa` Mode 2 *(Repeatable E2E Suites, `plugins/flow-qa/skills/flow-qa/SKILL.md`)*—omitting redundant prose in `flow-plan/SKILL.md`. Register `test-quality.md` in `docs/PROJECT_MAP.md`.
    - **Artifact Verification**: `plugins/flow-spec-check/rules/AGENTS.md` contains the 1-line Test Quality clause + `test-quality.md` cue; `plugins/flow-spec-check/rules/test-quality.md` exists with `trigger: model_decision` (`description <= 180` chars), defines "Name the Break", all 3 banned anti-patterns with Good/Bad examples, and all 3 Allowed Boundaries; `goldfish-lenses.md` includes the scan items; `flow-qa/SKILL.md` Mode 2 includes the 1-line Tier-1 assertion pointer; `docs/PROJECT_MAP.md` lists `test-quality.md`.
    - **Behavioral Verification**: Under `ENH-REQ-06` pressure tests, an agent prompted to write or review unit tests cites/applies hand-derived literal expectations and names the break instead of writing mirror assertions or mock-call-count-only tests.

  - [x] **`ENH-REQ-03` — `/flow-plan` `Review Focus` & Compaction-Proof Checkboxes**: Add a compact `## Review Focus` block (`1–5` domain/input-data edge cases—or explicit `None — <reason>` for trivial slices—explicitly distinct from `## 3. 4-Point Foundation & Reuse Check`, each mapping to a concrete step/test target or manual check) and extended compaction-proof step states (`[ ]` pending, `[/]` in-progress/failing with 1-line blocker/error note, `[x]` verified reverting to `[/]` if a later step regresses it, `[~]` descoped) to `plugins/flow-plan/skills/flow-plan/references/plan-template.md`, plus a brief Step 3 note in `plugins/flow-plan/skills/flow-plan/SKILL.md` permitting post-`Approve` checkbox updates inside `implementation_plan.md` (keeping `flow-plan` at zero `rules/` and `<= 200` lines).
    - **Given** a cycle planned and executed with `/flow-plan`, **When** `implementation_plan.md` is drafted and executed, **Then** `plan-template.md` and `flow-plan/SKILL.md` enforce `## Review Focus` (`1–5` domain/input failure modes or `None — <reason>` mapped to steps/tests), extended `[ ]` / `[/]` / `[x]` / `[~]` step tracking updated only after observed verification/failure output, `plugins/flow-plan/rules/` remains absent, and `flow-plan/SKILL.md` stays `<= 200` lines.

  - [x] **`ENH-REQ-04` — `/flow-discuss-design` Anti-Goals & Just-in-Time Visual Mockups**: Update `plugins/flow-discuss-design/skills/flow-discuss-design/SKILL.md`, `references/board-template.md`, and `references/spec-template.md` to: (a) capture **Anti-Goals** (*what makes this a failure even if it technically works*, allowing `None identified`), and (b) offer interactive visual mockups via native visual UI (`generative_ui` if available, falling back cleanly to Mermaid diagrams or ASCII wireframes on the Requirements Board if unavailable or on render error) **only** just-in-time when visual look/layout is the active decision (never during initial scoping or backend/architecture questions; session-wide decline memory after user refusal; visual choices captured onto the Requirements Board and exported spec). Zero `scratch/` code spikes.
    - **Artifact Verification**: `board-template.md` and `spec-template.md` include `Anti-Goals` (with `None identified` empty state), and `flow-discuss-design/SKILL.md` documents Anti-Goals, just-in-time visual mockup offer/session-decline rules, Mermaid/ASCII fallback, and Board/spec persistence while preserving strict zero-code/zero-scratch boundaries.
    - **Behavioral Verification**: During `/flow-discuss-design`, visual mockups are never offered during initial scoping or non-visual choices, are never re-offered in the same session after a decline, and chosen layout decisions appear on the Requirements Board/exported spec.

  - [x] **`ENH-REQ-05` — Always-On Technical Rigor & Clarify-First (+ Automatic Code-Review Playbook)**: Update `plugins/flow-spec-check/rules/AGENTS.md`'s heading and add 1 crisp always-on line (*Technical Rigor & Clarify-First*: ban performative agreement like *"You're absolutely right!"* / *"Great point!"*, verify technical claims/hunches against actual code before agreeing or editing—or state plainly what cannot be verified in greenfield/external/preference cases—push back once with evidence when wrong or YAGNI then execute if user explicitly confirms the trade-off, clarify **all** unclear items in one batched reply before editing any in multi-item requests unless the user overrides to proceed with clear items, and load `receiving-code-review.md` on PR/external review feedback). Create `plugins/flow-spec-check/rules/receiving-code-review.md` (`trigger: model_decision`, `description <= 180` chars) defining:
    - **5-Point Codebase Check**: (1) technically valid for this codebase, (2) breaks existing callers/behavior, (3) reason current implementation exists, (4) cross-platform/version compatibility, (5) reviewer missing broader context.
    - **YAGNI Grep Check**: Grep the codebase for actual callers/usage before implementing reviewer-requested abstractions, flags, or "proper" wrappers; push back if unused.
    - **Mixed-List & Failure Ordering**: Present all verified pushbacks + batched clarifying questions in one reply before editing; implement in `blocking -> simple -> complex` order and halt remaining items if a `blocking` fix fails verification. Register `receiving-code-review.md` in `docs/PROJECT_MAP.md`.
    - **Artifact Verification**: `flow-spec-check/rules/AGENTS.md` has the updated heading and Technical Rigor clause (`<= 10` lines total); `receiving-code-review.md` exists with `trigger: model_decision` (`description <= 180` chars), the 5-point codebase check, YAGNI grep check, mixed-list/pushback-override/blocking-halt rules; `docs/PROJECT_MAP.md` lists `receiving-code-review.md`.
    - **Behavioral Verification**: Under `ENH-REQ-06` pressure tests, an agent receiving a flawed technical hunch or multi-item review feedback uses zero banned sycophancy phrases, cites verified codebase state (or states unverifiability), batches all clarifying questions before editing, and applies `receiving-code-review.md` checks.

- **`Slice 2 — Docs, Playbook, Showcase & Flowcharts Sync (Complete)`**:
  - [x] **`ENH-REQ-07` — Core Markdown Docs & Plugin README Sync**: Updated `docs/ai-development-playbook.md`, `README.md`, and affected plugin READMEs (`plugins/flow-spec-check/README.md`, `plugins/flow-plan/README.md`, `plugins/flow-discuss-design/README.md`) to `4` always-on + `6` `model_decision` rules, broadened `flow-spec-check` scope, and concise Slice 1 pointers without duplicating rule bodies.
  - [x] **`ENH-REQ-08` — GitHub Pages Showcase, `obra/superpowers` Credit & Cross-Agent Install Prompt**: Updated `docs/data.js` (`GLOBAL_RULES`, `ENFORCEMENT_LAYERS`, `SKILLS_CATALOG`, `FLOWCHARTS` alt/captions, and `Obra Superpowers` in `CREDITS` for `docs/index.html#credits`) and `docs/install.js` (converting all `6` `model_decision` rules across `flow-refactor-audit` and `flow-spec-check`); both passed `node --check`.
  - [x] **`ENH-REQ-09` — Rebuild 3 Diagrams as HTML/CSS Templates & Render 4K PNGs *(automated checks + user visual confirmation)***: Built `docs/charts/playbook-page1.html`, `docs/charts/playbook-page2.html`, and `docs/charts/suite-modes.html` plus `scripts/render-charts.ps1` (headless Chrome `1920x1080` @ `2x` DPR), producing exact `3840x2160` PNGs (`docs/ai-development-playbook-flowchart.png`, `docs/ai-development-playbook-flowchart-page2.png`, `docs/flow-skills-modes-flowchart.png`) verified crisp via `read_file` and confirmed by user after `image-generator` downsampling/text-garbling triggered an explicit mid-cycle pivot.

- **`Later`**:
  - [ ] Revisit any deferred Parking Lot items (Git worktrees/branch finish, session transcript forensics, tactical debugging playbooks) only if real workflow pain emerges.

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`ENH-NFR-01` — Mechanical Suite Validation**:
  - **Description**: Extend `scripts/validate-suite.ps1` (inside existing Section `# 5` / rule checks) to parse multiline `description: >-` YAML frontmatter, verify all 9 `flow-*` `SKILL.md` descriptions start with `Use when`, stay `<= 280` characters, and end with `(/flow-<name>)`, verify `plugins/flow-spec-check/rules/AGENTS.md` is `<= 10` lines (keeping `<= 40` hard cap for other `AGENTS.md`), and verify `test-quality.md` and `receiving-code-review.md` declare `trigger: model_decision` with `description <= 180` chars—alongside all existing manifest, `flow-plan` zero-rules / `<= 200`-line, SVG, and `PROJECT_MAP.md` path checks.
  - **Acceptance Criteria**:
    - `powershell -ExecutionPolicy Bypass -File .\scripts\validate-suite.ps1` passes (`exit 0`) on the compliant repo.
    - **Negative-Path Verification**: Running a temporary/fixture violation (missing `Use when`, `> 280` chars, or missing `(/flow-<name>)` suffix) causes `validate-suite.ps1` to exit non-zero and name the failing file and rule.
- **`ENH-NFR-02` — Token Hygiene & Safe Global Sync Parity**:
  - **Description**: Keep `plugins/flow-plan/rules/` absent, keep `plugins/flow-spec-check/rules/AGENTS.md` `<= 10` lines, keep both new topic rules as `trigger: model_decision` (`description <= 180` chars—bodies loaded on demand; concise descriptions minimize per-turn prompt-index tokens), and run a pre-push global parity check before `PushToGlobal` so ad-hoc un-pulled global edits are never silently overwritten.
  - **Acceptance Criteria**:
    - `plugins/flow-plan/rules/` does not exist; `plugins/flow-spec-check/rules/AGENTS.md` is `<= 10` lines with no YAML frontmatter; both topic rules use `trigger: model_decision` with `description <= 180` chars.
    - Pre-push parity check confirms no unexpected un-pulled global edits (or resolves them first), and `powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PushToGlobal` followed by `powershell -ExecutionPolicy Bypass -File .\scripts\validate-suite.ps1 -CheckGlobalParity` exits `0` with zero failures.
- **`ENH-NFR-03` — Docs Count Parity, Clean Visual Inspection & Post-Edit Global Sync**:
  - **Description**: Guarantee zero leftover stale `"4 on-demand"` / `"4 model_decision"` counts across docs and showcase files, verify every regenerated 4K PNG visually via `read_file` before overwriting or closing out, and re-sync plugin README edits to `~/.gemini/config/plugins/`.
  - **Acceptance Criteria**:
    - Repo-wide grep across `README.md`, `docs/*.md`, `docs/*.js`, `docs/*.html`, and `plugins/flow-*/README.md` finds zero stale `"4 on-demand"` / `"4 model_decision"` suite references.
    - `read_file` inspection confirms all 3 updated 4K PNG flowcharts show crisp typography, accurate `6`-rule / `test-quality.md` / `receiving-code-review.md` labels, and matching palette/layout.
    - After plugin README updates, `powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PushToGlobal` and `powershell -ExecutionPolicy Bypass -File .\scripts\validate-suite.ps1 -CheckGlobalParity` exit `0` with zero failures.

---

## 5. Domain Knowledge, External Data Sources & References

- **Upstream Inspiration Source**: [`obra/superpowers`](https://github.com/obra/superpowers/tree/main/skills) — specifically adapting concepts natively for Antigravity from:
  - `writing-skills/references/discovery.md` (trigger-only `SKILL.md` descriptions)
  - `test-driven-development/writing-good-tests.md` ("Name the Break" test-quality guardrails)
  - `writing-plans` (`Review Focus` unstated failure modes & step-completion checkboxes)
  - `brainstorming` (anti-goals, just-in-time visual mockups)
  - `receiving-code-review` (anti-sycophancy, clarify-all-before-fixing, codebase verification, YAGNI pushback)
  - `writing-skills/references/bulletproofing.md` (RED→GREEN→REFACTOR pressure testing & rationalization capture)

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale | Alternatives Rejected & Trade-Offs |
| :--- | :--- | :--- | :--- |
| Spec Structure & Pace | Quick Outline umbrella spec (`docs/specs/flow-suite-enhancements-requirements.md`) | Coordinates cross-plugin upgrades cleanly before implementation without heavyweight 5-bucket ceremony | Editing 6+ individual plugin specs piecemeal (risked inconsistent cross-plugin rules and fragmented review) |
| Trigger-Only `SKILL.md` Descriptions (`ENH-REQ-01`) | Pure `Use when...` trigger phrasing (`<= 280` chars) + `(/flow-<name>)` | Prevents agents from shortcutting via workflow summaries in system-prompt listings while preserving trigger accuracy | Keeping capability/mode summaries (risked shortcutting full `SKILL.md` reads across overlapping skills like `/flow-debug` vs. `/flow-research-resolve`; mitigated by crisp intent/symptom phrasing) |
| "Name the Break" Test Quality (`ENH-REQ-02`) | Lean SSOT: 1-line `AGENTS.md` + `test-quality.md` (`model_decision`) + `goldfish-lenses.md` + 1-line `/flow-qa` Mode 2 pointer | Universal awareness (~1 line always-on) with Good/Bad examples loaded on demand and zero 6-file prose duplication | (1) `trigger: glob` on test files (injects body even when merely reading tests); (2) duplicating full checklists into `flow-plan/SKILL.md` & `flow-qa/SKILL.md` (maintenance drift) |
| `/flow-plan` `Review Focus` (`ENH-REQ-03`) | Dedicated `## Review Focus` (`1–5` domain/input edges) + extended `[ ]`/`[/]`/`[x]`/`[~]` checkboxes | Keeps domain/input-data edge cases pinned to tests separate from architectural `4-Point Check` and enables true crash/compaction recovery | Folding into `## 3. 4-Point Check` (buried input edge cases inside architecture/concurrency prose) and 2-state `[ ]`/`[x]` (couldn't distinguish failing/blocked steps from untouched ones) |
| `/flow-discuss-design` Mockups & Spikes (`ENH-REQ-04`) | Anti-Goals + just-in-time `generative_ui` (Mermaid/ASCII fallback); drop `scratch/` code spikes | Preserves `/flow-discuss-design`'s 100% zero-code boundary and avoids Plan-Gate contradictions | Keeping opt-in `scratch/` code spikes (conflicted with `flow-discuss-design/SKILL.md` + `flow-research-resolve/rules/AGENTS.md` and couldn't import workspace packages cleanly; routed feasibility spikes to `/flow-research-resolve` / `/flow-plan`) |
| Technical Rigor & Receiving Code Review (`ENH-REQ-05`) | Hybrid: 1-line always-on invariant in `flow-spec-check/rules/AGENTS.md` + automatic `receiving-code-review.md` (`model_decision`) | Makes anti-sycophancy, verify-first, and clarify-all normal background behavior in every chat with zero new slash commands | (1) Dedicated 10th `/flow-receive-review` plugin (extra slash-command clutter); (2) pure `model_decision` only (misses casual sycophancy/hunches in normal chat) |
| Skill TDD & Baseline Ordering (`ENH-REQ-06`) | Repo-local `docs/skill-tdd-playbook.md` executed Phase A (RED before `PushToGlobal`) -> Phase C (GREEN/REFACTOR) | Keeps global slash menu clean in app repos and avoids contaminating RED baselines with already-pushed rules using one simple workflow | (1) Deploying Slice 1 globally first + dual Pre-Push/Post-Push playbook modes (extra complexity); (2) global `/flow-skill-tdd` plugin (unneeded outside `Gemini-Skills`) |
| *(Slice 2)* Docs, Showcase & Chart Scope (`ENH-REQ-07`–`09`) | Revise umbrella spec + update Markdown, `data.js`/`install.js` (`obra/superpowers` credit), and all 3 PNG charts | Keeps `9`-skill/`4`-always-on/`6`-`model_decision` counts unified across repo, website, cross-agent installer, and visual diagrams | (1) Separate standalone docs spec (extra spec fragmentation); (2) updating Markdown only while leaving Playbook Page 2 PNG & `install.js` stale |
| *(Slice 2)* 4K Chart Update Method (`ENH-REQ-09`) | Standalone HTML/CSS templates (`docs/charts/*.html`) + `scripts/render-charts.ps1` (headless Chrome `3840x2160` PNGs) + `read_file` visual check | Eliminates text garbling and `1408x768` JPEG downsampling while making future chart updates instant text edits | (1) `image-generator` editing of existing PNGs (attempted across all 3 charts and rejected after downsampling + garbling tiny filenames); (2) keeping stale `4`-rule charts untouched |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None

### Unconfirmed Assumptions
- `docs/vibe-coding-research.md`, `docs/security.html`, and `docs/security.js` remain out of scope for Slice 2 unless requested.

### Pending Research
- None

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-15 | `v1.0` | Initial Quick Outline specification created via `/flow-discuss-design`. |
| 2026-12-15 | `v1.1` | Applied all 13 Goldfish Stress-Test revisions (`SC-01`–`SC-13`): dropped `scratch/` code spikes; reordered `ENH-REQ-06` into Phase A pre-`PushToGlobal` RED capture; tightened `280`-char `SKILL.md` cap, `(/flow-<name>)` + `model_decision` + negative-path validator checks; defined `"Name the Break"` with I/O-fake/round-trip/characterization exemptions and Lean SSOT; defined `5-point codebase check`, `YAGNI grep check`, and review override/failure states; added `[/]`/`[~]` compaction-recovery states; added `generative_ui` fallback/persistence; and added Section 6 rejected alternatives. |
| 2026-12-15 | `v1.2` | Checked off verified Slice 1 (`ENH-REQ-01`–`06`) after `PushToGlobal` parity and `2/2` GREEN behavioral passes; added **Slice 2 (`ENH-REQ-07`–`09`, `ENH-NFR-03`)** & Anti-Goals via `/flow-discuss-design` to sync Markdown docs, plugin READMEs, GitHub Pages (`data.js` + `obra/superpowers` credit, `install.js`), and all 3 4K PNG flowcharts via `image-generator`. |
| 2026-12-15 | `v1.3` | Shipped Slice 2 (`ENH-REQ-07`–`09`, `ENH-NFR-03`) via `/flow-plan`: synced Markdown docs, plugin READMEs, `docs/data.js` (`#credits` `obra/superpowers`), and `docs/install.js`; replaced failed `image-generator` edits with crisp HTML/CSS templates (`docs/charts/*.html`) + `scripts/render-charts.ps1` rendering verified `3840x2160` PNGs; verified `0` stale counts, `node --check`, and `validate-suite.ps1 -CheckGlobalParity` (`0` issues across 12 plugins). |
