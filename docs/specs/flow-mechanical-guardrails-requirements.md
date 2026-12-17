# Requirements Specification: `/flow-*` Mechanical Guardrails (`PROJECT_MAP` Freshness & Front-Door Enforcement)

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
Close two structural reliability gaps surfaced by community review of our `/flow-*` Antigravity plugin suite (`Gemini-Skills`), both stemming from relying on probabilistic prompt rules instead of deterministic mechanical checks:
1. **Stale-Map Failure (Tymon Tran)**: `docs/PROJECT_MAP.md` is updated only when an agent remembers (or during on-demand `/flow-project-map` Mode 3 — Health Check / Prune). Neither `/flow-spec-check` nor pre-commit/CI checks the map against the real file tree, so moved/deleted files ("ghost paths") or newly added unmapped screens/modules ("omission drift") cause agents to act confidently on stale context.
2. **Front-Door Bypass Under Pressure (Konstantin Tihaev)**: Law 1 ("Shared Front Doors" — centralized gateways, repositories, theme/tokens, and auth helpers) is enforced via prompt rules and after-the-fact `/flow-refactor-audit` scans. During fast bug fixes (`/flow-debug`) or quick slices (`/flow-plan`), a model naturally takes the path of least resistance and inlines raw DB/API/HTTP/SDK calls right where the error occurred unless a deterministic linter or test mechanically rejects the change before acceptance.

- **Target Users (3-Line Profile)**:
  - **Who**: Solo and small-team AI-assisted developers using the `/flow-*` Antigravity plugin suite across Web/TS, Flutter/Dart, Kotlin/Android, Python, and doc/skill repositories.
  - **What they already know / use**: Native Antigravity plugins (`Gemini-Skills`), Git, and each project's native linter/test runner (`npm test`/ESLint, `pytest`/Ruff, `flutter test`, Gradle/Detekt, PowerShell).
  - **What they care about most**: Architectural invariants and project maps that actually hold as a codebase grows—without slow toolchains or noisy false positives that block everyday prototyping.

### Goals
- Replace purely probabilistic `docs/PROJECT_MAP.md` maintenance with deterministic path-existence, line-cap (with sub-map segmentation for large repos), and smart omission checks wired into target repos' normal `lint`/`test` runs (plus optional CI/pre-commit snippets) and executed automatically during `/flow-plan` Step 1, `/flow-spec-check` Mode 2 (Spec-vs-Code Drift & Floor Check), and `/flow-project-map` Mode 3.
- Pair Law 1 ("Shared Front Doors") with stack-native mechanical import and restricted-global enforcement (`no-restricted-imports` + `no-restricted-globals` in ESLint, Ruff `TID251`, Detekt `ForbiddenImport`, plus a lightweight ~30-line import-scanning unit test fallback for Flutter/Dart and generic stacks), bundled into Slice #0 / Phase 0 (brand-new repo setup) and adopted non-destructively via a **Scoped Ratchet** in brownfield `/flow-refactor-audit` passes. *(Inline hardcoded theme literals and duplicated domain math remain enforced via `/flow-debug` checklist, `/flow-spec-check` Mode 3 Doubt Diff, and `/flow-refactor-audit` Specialist B.)*
- Close `/flow-debug`'s localized-fix blind spot by detecting Front-Door bypasses (escalating instead of inlining raw SDK/DB/global/theme workarounds) and running the repo's linter/boundary gate + suppression-tampering diff check before marking fixes done.
- Dogfood deterministic map-freshness, omission, and `180`-char topic-rule validation inside `Gemini-Skills` (`scripts/validate-suite.ps1`) and verify agent compliance under pressure via `docs/skill-tdd-playbook.md`.

### Explicit Non-Goals / Deferred Scope
- Adding a 10th `/flow-*` slash-command plugin or any new always-on `AGENTS.md` or `model_decision` (on-demand topic) rule files (suite remains `9` personal `flow-*` plugins, `4` always-on rules, and `6` `model_decision` rules).
- Shipping custom AST parsers, external npm/PyPI CLI packages (`eslint-plugin-boundaries`, `import-linter`), or mandatory OS-specific Git hook managers (e.g., Husky) required just to initialize a project.
- Modifying `plugins/flow-discuss-design/`, `plugins/flow-research-resolve/`, or `plugins/flow-qa/` (`flow-discuss-design` stays at product altitude; `flow-research-resolve` and `flow-qa` already inherit always-on `flow-project-map/rules/AGENTS.md` and verified `file:line` lookups).
- Modifying imported upstream plugins (`deep-research`, `gemini-frontend-design`, `floorplan`).
- Automatically rewriting or deleting user-authored linter/CI configs when onboarding brownfield repositories.

### Anti-Goals
- Noisy false-positive omission or boundary checks (e.g., failing on `*.test.*`, `index.*`, `types.*`, prose tokens, or archived specs) that train developers to disable hooks or bypass checks.
- Heavyweight external dependencies or fragile cross-platform hook requirements that break local or headless runs.
- Always-on prompt/token bloat exceeding existing rule or skill caps (`flow-spec-check/rules/AGENTS.md <= 10` lines, other `AGENTS.md <= 40` lines, `flow-plan` at `0` rules & `<= 200` lines, `SKILL.md` descriptions `<= 280` chars).

### Hard Boundaries & Confirmation Gates
- **Never**: Silently overwrite existing user linter/CI configs during brownfield onboarding; add lint/type/boundary suppressions or expand `ignorePatterns`/legacy baselines to silence new violations; auto-commit or run `PushToGlobal` if pre-edit global parity check found un-pulled global drift.
- **Never without my yes**: Destructive edits to user-authored repo tooling/CI pipelines; pushing Git tags/commits to remotes; applying a temporary `/flow-debug` Front-Door bypass hotfix override; deploying global plugin changes before local `validate-suite.ps1` passes.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Native Antigravity plugins (`plugin.json`, `SKILL.md`, `references/*.md`, plain-Markdown `rules/AGENTS.md`, YAML `trigger: model_decision` topic rules) + Windows PowerShell tooling (`scripts/validate-suite.ps1`, `scripts/sync-plugins.ps1`, `scripts/render-charts.ps1`).
- **Integration Touchpoints (Lean Single Source of Truth)**:
  - **Core 5 Plugins (Deep Impact)**:
    - `plugins/flow-project-map/`: new on-demand `skills/flow-project-map/references/mechanical-checks.md`, plus updates to `SKILL.md` (Modes 1–3), `references/slice-0-checklist.md`, and `rules/AGENTS.md` (currently 5 lines).
    - `plugins/flow-plan/`: `skills/flow-plan/SKILL.md` (currently 86 lines, cap `<= 200`, `0` rules) and self-contained `skills/flow-plan/references/plan-template.md`.
    - `plugins/flow-spec-check/`: `skills/flow-spec-check/SKILL.md` (Mode 2 Drift & Mode 3 Doubt Diff) and `skills/flow-spec-check/references/goldfish-lenses.md`. (`rules/AGENTS.md` stays untouched at 8/10 lines unless Phase A RED baselines prove a gap.)
    - `plugins/flow-debug/`: `skills/flow-debug/SKILL.md` (Sections 1.3 Post-Discovery Front-Door Check, Section 2 Hard Escalation Gate, and Section 4 Prove-It Execution & Verification).
    - `plugins/flow-refactor-audit/`: `skills/flow-refactor-audit/SKILL.md` (Specialist B — Architecture/Front Doors & Specialist D — Observability/Map Sync), `references/universal-core-lenses.md`, `rules/day-0-greenfield.md`, and `rules/shared-code-buckets.md`. (`rules/AGENTS.md` stays untouched at 9 lines unless Phase A RED baselines prove a gap.)
  - **Light-Touch Plugin (1)**: `plugins/flow-security-audit/skills/flow-security-audit/SKILL.md` (Mode 2 Targeted Red-Team & Mode 3 Full Pre-Launch Audit — Security Front-Door mechanical boundary hardening).
  - **Untouched Plugins (3)**: `flow-discuss-design`, `flow-research-resolve`, and `flow-qa` (plus imported upstream plugins).
  - **Repo Tooling & Skill TDD**: `scripts/validate-suite.ps1`, `docs/skill-tdd-playbook.md`, `docs/PROJECT_MAP.md`.
  - **Slice 2 Docs, Showcase & Charts**: `README.md`, `docs/ai-development-playbook.md`, affected plugin `README.md` files (`flow-project-map`, `flow-plan`, `flow-spec-check`, `flow-debug`, `flow-refactor-audit`, `flow-security-audit`), `docs/data.js`, `docs/install.js` (if affected), `docs/charts/*.html` (`playbook-page1.html`, `playbook-page2.html`, `suite-modes.html`), and `docs/*.png` (`3840x2160`).

### System / Workflow Diagrams
```mermaid
flowchart TD
    PA["Phase A: Pre-Edit Global Parity + Skill TDD RED Baselines (MECH-REQ-07)"] -->|"Confirm clean mirror & capture RED before PushToGlobal"| PB["Phase B: Slice 1 Plugin, Rule & Validator Edits"]
    PB --> R1["flow-project-map: mechanical-checks.md + Slice #0 + Modes 1-3 (MECH-REQ-01)"]
    PB --> R2["flow-plan: Phase 0 sync + Step 1 pre-flight + Step 4 check (MECH-REQ-02)"]
    PB --> R3["flow-spec-check: Mode 2 file-tree map drift + Mode 3 boundary DoD (MECH-REQ-03)"]
    PB --> R4["flow-debug: Front-Door bypass check + lint/boundary gate (MECH-REQ-04)"]
    PB --> R5["flow-refactor-audit: Day-0/Buckets + Specialist B & D (MECH-REQ-05)"]
    PB --> R6["flow-security-audit: Security Front-Door boundary hardening (MECH-REQ-06)"]
    PB --> R7["validate-suite.ps1 dogfooding + negative checks (MECH-REQ-07)"]
    R1 & R2 & R3 & R4 & R5 & R6 & R7 --> PC["Phase C: PushToGlobal -> -CheckGlobalParity -> GREEN >= 2 passes"]
```

---

## 3. Functional Requirements, Key Entities & Vertical Slices

### Key Entities & Rules *(Compact Inline Constraints)*
| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Transition Rules |
| :--- | :--- | :--- | :--- |
| `mechanical-checks.md` (`flow-project-map/references/`) | Stack recipes for Map Freshness + Front-Door Boundary checks | On-demand reference (zero always-on cost); covers JS/TS (ESLint + Node), Python (Ruff + pytest), Kotlin/Android (Detekt + Gradle/Kotlin check), Flutter/Dart & generic boundary test; points PowerShell doc/skill repos to `scripts/validate-suite.ps1` | Loaded only during `/flow-project-map` Modes 1–3 or explicit check setup |
| Target-Repo Map Check Script/Test | `mapFile: string (req)`, `subMaps: string[] (opt)`, `maxLines: int (req)`, `watchedDirs: string[] (req)`, `ignorePatterns: string[] (req)` | `maxLines = 200` per map file (`PROJECT_MAP.md` or linked `docs/maps/<domain>.md`); broad root `watchedDirs` (e.g., `src/`, `lib/`, `app/`, `docs/specs/`); default ignores: `*.test.*`, `*.spec.*`, `*_test.*`, `index.*`, `types.*`, `*.d.ts`, `archive/**`; skips fenced code blocks, requires `/` or root-file allowlist, strips `#L...`/`:line`, treats trailing `/` as dir, normalizes `\`/`/`, verifies case-exact disk match | `Pass (0 ghosts, <= 200 lines/file, 0 unmapped watched files, 0 orphaned sub-maps)` \| `Fail (lists exact ghost paths / overflow / unmapped files)` |
| Target-Repo Front-Door Boundary Check | `restrictedLayers: string[] (req)`, `forbiddenImports: string[] (req)`, `forbiddenGlobals: string[] (opt)`, `allowedFrontDoors: string[] (req)`, `legacyRatchet: string[] (opt)` | Enforced via native linter (`no-restricted-imports` + `no-restricted-globals` excluding test files, Ruff `TID251`, Detekt `ForbiddenImport`) or ~30-line import-scanning unit test fallback; wired into normal `lint`/`test`; optional brownfield **Scoped Ratchet** (`overrides` / `per-file-ignores` / Detekt baseline) | `Pass` \| `Fail (names offending file + forbidden import/global + target Front Door, or legacy ratchet growth)` \| `N/A (no supported linter)` |
| `validate-suite.ps1` Integrity Checks (`Gemini-Skills`) | Section `# 4` `model_decision` char cap + Section `# 6` backtick path grammar + watched globs | Enforces `<= 180`-char `description` across ALL `plugins/flow-*/rules/*.md` `model_decision` files; checks all non-fenced backtick paths containing `/` (stripping `#L...`/`:line`, skipping `*`/`<`/`>`/`...`, trailing `/` dir check, case-exact match); watches `plugins/*/skills/*/SKILL.md`, `plugins/flow-*/rules/*.md`, `scripts/*.ps1`, `docs/specs/*.md` (ignoring `docs/specs/archive/`) | `exit 0 (0 issues)` \| `exit 1 (names exact violation & path)` |
| Skill TDD Pressure Scenarios (`docs/skill-tdd-playbook.md`) | Scenario prompt + baseline RED capture + GREEN verification | 2 new scenarios run on fresh zero-history subagents (or fresh chats): (1) `/flow-spec-check` Mode 2 stale-map detection; (2) `/flow-debug` Front-Door bypass rejection | `RED (if premature GREEN, tighten pressure before Phase B) -> Edit & PushToGlobal -> GREEN (>= 2 consecutive passes; any failure resets streak)` |

### Iterative Vertical Slices (`Now / Next / Later`)
- **`Now (Slice 1 — Mechanical Checks, Skill Sweep, Validator & Skill TDD)`**:
  *(Execution order inside Slice 1: **Phase A** pre-edit `-CheckGlobalParity` + `MECH-REQ-07` RED baseline capture BEFORE edits/`PushToGlobal` -> **Phase B** `MECH-REQ-01`–`07` edits + `validate-suite.ps1` negative checks -> **Phase C** `PushToGlobal`, post-push `-CheckGlobalParity`, and `>= 2` consecutive GREEN passes.)*

  - [x] **`MECH-REQ-01` — `flow-project-map` Starter Recipes & Deterministic Map-Check Integration**: Create on-demand `plugins/flow-project-map/skills/flow-project-map/references/mechanical-checks.md` containing compact, copy-ready recipes for:
    - (a) Zero-dependency **Map Freshness Check** across JS/TS (Node), Python, Kotlin/Gradle, and Dart/Flutter (pointing PowerShell doc/skill repos to `scripts/validate-suite.ps1`): parses non-fenced backticked paths containing `/` (or explicit root files), strips `#L...`/`:line` anchors, checks trailing `/` as directories, normalizes separators, enforces **case-exact** disk matching, checks `<= 200` lines per map file (supporting **Segmentation** via `docs/PROJECT_MAP.md` linking `docs/maps/<domain>.md` sub-maps `<= 200` lines each + detecting orphaned sub-maps), and validates broad `watchedDirs` (`src/`, `lib/`, `app/`, `docs/specs/`) minus default `ignorePatterns` (`*.test.*`, `*.spec.*`, `*_test.*`, `index.*`, `types.*`, `*.d.ts`, `archive/**`), wired into `test`/`lint` + optional CI/pre-commit snippet.
    - (b) **Mechanical Front-Door Boundary Enforcement** for forbidden module imports & restricted globals: ESLint `no-restricted-imports` + `no-restricted-globals` (`fetch`, `localStorage` in UI layers, excluding `*.test.*`/`*.spec.*`), Ruff `TID251`, Detekt `ForbiddenImport`, plus a ~30-line import-scanning unit test fallback (Dart/Flutter & generic stacks), **plus Scoped Ratchet** recipes (ESLint legacy `overrides`, Ruff `per-file-ignores`, Detekt baseline) for brownfield adoption without overwriting existing configs.
    - Update `plugins/flow-project-map/skills/flow-project-map/SKILL.md` (Mode 1 delegates setup to `slice-0-checklist.md` / `/flow-plan` Phase 0; Mode 2 *offers* non-destructive check snippets requiring Plan Approval Gate if applied; Mode 3 discovers and runs the repo's map check first, flags if missing, and audits `index.*`/`types.*` files for hidden business logic), `references/slice-0-checklist.md`, and `plugins/flow-project-map/rules/AGENTS.md` (1-sentence clause in Rule 3 to run the repo's map-freshness check when present and flag ghost paths rather than guessing).
    - **Given** `plugins/flow-project-map/` after Slice 1 edits, **When** its files are inspected, **Then** `references/mechanical-checks.md` exists with Map Freshness (including path grammar, case-exact matching, sub-map segmentation, broad `watchedDirs`, default `ignorePatterns`, `test`/`lint` + CI/pre-commit wiring, and `validate-suite.ps1` pointer) and Front-Door Boundary (imports + ESLint globals + Scoped Ratchet + unit-test fallback) recipes; `SKILL.md` Modes 1–3 respect the Plan Approval Gate; `slice-0-checklist.md` lists both checks; and `rules/AGENTS.md` remains plain Markdown `<= 40` lines.

  - [x] **`MECH-REQ-02` — `/flow-plan` Phase 0 Sync, Step 1 Map Pre-Flight & Close-Out Verification**: Update self-contained Section 1 of `plugins/flow-plan/skills/flow-plan/references/plan-template.md` (zero cross-plugin path dependencies) to include deterministic Map Freshness Check and Mechanical Front-Door Boundary check items + stack quick reminders (noting Scoped Ratchet for brownfield repos and `N/A (no supported linter)` for doc-only/unconfigured repos). Update `plugins/flow-plan/skills/flow-plan/SKILL.md`: (a) Step 1 discovers any configured map-freshness check (`package.json`/`pyproject.toml`/CI) or runs a fast case-exact path-existence check on in-scope `docs/PROJECT_MAP.md` entries before orienting—if `PROJECT_MAP.md` is absent, proceed from prompt/spec and offer `/flow-project-map` in Next Steps; if drift/ghosts are detected, pause planning and reconcile stale entries or confirm with the user via `ask_question` before drafting; (b) Step 3 Phase 0 Green Checkpoint verifies strict lint + boundary check (or `N/A`) + map check + smoke test green before Slice 1 feature files; (c) Step 4.1 updates `docs/PROJECT_MAP.md` (and boundary allowlists when adding a new Front Door) and re-runs the repo's map-freshness check when present. *(Superseded in part by `REL-REQ-11` and `REL-REQ-13` in `docs/specs/flow-reliability-loop-requirements.md`: `plan-template.md` §1 no longer duplicates self-contained Slice #0 items or assumes zero cross-plugin path dependencies—the `/flow-*` suite is installed as a set and references `plugins/flow-refactor-audit/rules/day-0-greenfield.md`, and the Plan Approval Gate uses the single small & safe test.)*
    - **Given** `plugins/flow-plan/` after Slice 1 edits, **When** `SKILL.md` and `plan-template.md` are inspected, **Then** Step 1 discovery/missing/stale-map state transitions, self-contained Phase 0 items/checkpoint (`N/A` fallback included), and Step 4.1 allowlist + map-check verification are documented; `plugins/flow-plan/rules/` remains absent; and `SKILL.md` stays `<= 200` lines.

  - [x] **`MECH-REQ-03` — `/flow-spec-check` File-Tree Map Drift & Boundary-Rule Erosion Checks**: Update `plugins/flow-spec-check/skills/flow-spec-check/SKILL.md` and `references/goldfish-lenses.md`: (a) Mode 2 runs a mandatory **Map-vs-File-Tree Integrity Check** (discovering and running the repo's map-freshness check if present, OR directly applying the non-fenced `/` backtick-path grammar + case-exact disk check + `<= 200`-line/sub-map cap + `watchedDirs`/diff scan; if `docs/PROJECT_MAP.md` is absent, log `Missing PROJECT_MAP.md` cleanly without failing the run) and reports ghost paths or unmapped structural files under Real Gaps in `spec_drift_report.md`; (b) Mode 2 Floor Guard Scan & `goldfish-lenses.md` check `git diff` for weakened/deleted/suppressed boundary rules (`eslint-disable`, `# noqa`, `TID251`/`no-restricted-imports` removal, or unauthorized `ignorePatterns`/legacy-ratchet additions) and run configured map/boundary checks (`N/A` if unsupported); (c) Mode 3 Doubt Diff & Standing DoD verify diffs do not bypass registered Front Doors (imports, globals, or inline theme/math) or weaken boundary checks. Keep `plugins/flow-spec-check/rules/AGENTS.md` unchanged at 8/10 lines unless Phase A RED baselines prove an always-on gap.
    - **Given** `plugins/flow-spec-check/SKILL.md` and `goldfish-lenses.md` (plus `MECH-REQ-07` Mode 2 runtime scenario), **When** inspected and pressure-tested against a repo with a ghost path, unmapped Front Door, absent map, or weakened boundary rule, **Then** Mode 2 specifies exact file-tree check discovery, absent-map handling, and Real Gap / Floor Guard reporting, Mode 3 Standing DoD checks Front-Door bypasses and boundary erosion, `flow-spec-check/rules/AGENTS.md` remains `<= 10` lines, and Mode 2 stale-map detection passes `MECH-REQ-07` `>= 2/2` GREEN.

  - [x] **`MECH-REQ-04` — `/flow-debug` Front-Door Bypass Check & Mandatory Lint/Boundary Verification**: Update `plugins/flow-debug/skills/flow-debug/SKILL.md`: (a) extend Section 1.3 (*Post-Discovery Front-Door Check*) and Section 2 (*Hard Escalation Gate*) so triage verifies not only whether the edited file *is* a Shared Front Door, but also whether the proposed minimal fix would **bypass** a Front Door by inlining raw DB/API/HTTP/SDK imports, restricted globals (`fetch`/`localStorage`), duplicated business rules, or hardcoded theme tokens inside a UI screen/controller—escalating via Section 2 (unless the user explicitly approves a temporary hotfix override with follow-up cleanup note); (b) update Section 4 (*Prove-It Execution & Verification*) to run the repo's linter/boundary check (`N/A` if none configured) alongside targeted regression tests AND verify via `git diff` that the fix added zero boundary suppressions (`eslint-disable`, `# noqa`, `ignorePatterns`/ratchet tampering) before marking done.
    - **Given** `plugins/flow-debug/skills/flow-debug/SKILL.md` (plus `MECH-REQ-07` `/flow-debug` runtime scenario), **When** inspected and pressure-tested on a localized UI bug tempting an inlined raw DB/HTTP/global call, **Then** Sections 1.3, 2, and 4 explicitly define Front-Door bypass detection, user-approved hotfix override, lint/boundary execution, and suppression-diff checks, and the `/flow-debug` scenario passes `MECH-REQ-07` `>= 2/2` GREEN.

  - [x] **`MECH-REQ-05` — `/flow-refactor-audit` Brownfield Boundary Adoption & Deterministic Map Audit**: Update `plugins/flow-refactor-audit/rules/day-0-greenfield.md` and `rules/shared-code-buckets.md` (preserving `trigger: model_decision` and `description <= 180` chars) to pair registered Front Doors with mechanical import/global boundary checks (Scoped Ratchet for brownfield) and deterministic map checks. Keep `plugins/flow-refactor-audit/rules/AGENTS.md` unchanged at 9 lines unless Phase A RED baselines prove a gap. Update `plugins/flow-refactor-audit/skills/flow-refactor-audit/SKILL.md` and `references/universal-core-lenses.md` so **Specialist B** (Front Doors & Architecture) flags missing mechanical boundary checks on brownfield repos (recommending non-destructive **Scoped Ratchet** adoption in Phase 2 refactoring and auditing `index.*`/`types.*` files for hidden logic) and **Specialist D** (Observability & Map Sync) runs deterministic disk/case-exact verification on `docs/PROJECT_MAP.md` (and linked sub-maps) and flags missing automated map-freshness checks.
    - **Given** `plugins/flow-refactor-audit/` after Slice 1 edits, **When** rules, `SKILL.md`, and `universal-core-lenses.md` are inspected and validated, **Then** Day-0, Shared-Code Buckets, Specialist B (Scoped Ratchet + barrel audit), and Specialist D (deterministic map check) are present while all rule line/char caps (`<= 180` chars, `<= 40` lines) pass `validate-suite.ps1`.

  - [x] **`MECH-REQ-06` — Light-Touch Alignment (`flow-security-audit` Security Front-Door Boundary Hardening)**: Narrowed from a 3-plugin sweep because `flow-research-resolve` and `flow-qa` already inherit always-on `flow-project-map/rules/AGENTS.md` and verified `file:line` checks. Update `plugins/flow-security-audit/skills/flow-security-audit/SKILL.md` Mode 2 (Targeted Red-Team) & Mode 3 (Full Pre-Launch Audit) to check whether client/UI code directly imports privileged SDKs or raw outbound clients bypassing Security Front Doors and recommend non-destructive mechanical boundary lint/test enforcement during hardening. Leave `flow-discuss-design`, `flow-research-resolve`, and `flow-qa` untouched.
    - **Given** `plugins/flow-security-audit/skills/flow-security-audit/SKILL.md` and the untouched `SKILL.md` files (`flow-discuss-design`, `flow-research-resolve`, `flow-qa`), **When** inspected and checked with `git diff`, **Then** `flow-security-audit` Mode 2/3 includes the Security Front-Door boundary hardening check, the 3 untouched plugins have zero diffs, and all `SKILL.md` descriptions/caps pass `validate-suite.ps1`.

  - [x] **`MECH-REQ-07` — `Gemini-Skills` Self-Dogfooding (`scripts/validate-suite.ps1`) & Skill TDD Pressure Scenarios**:
    - (a) **Validator Upgrade**: Extend `scripts/validate-suite.ps1` Section `# 4` to enforce `description <= 180` chars across **all** `plugins/flow-*/rules/*.md` `model_decision` topic rules (including `flow-refactor-audit/rules/shared-code-buckets.md`). Upgrade Section `# 6` to parse non-fenced backticked paths containing `/` (plus explicit root files like `README.md`, `GEMINI.md`), strip `#L...`/`:line` anchors, skip placeholders/globs (`*`, `<`, `>`, `...`), treat trailing `/` as directory checks, normalize `\`/`/`, verify **case-exact** disk paths across all extensions (`.md`, `.ps1`, `.svg`, `.png`, `.html`, `.js`, `.css`, `.json`), AND fail on any unmapped `plugins/*/skills/*/SKILL.md`, `plugins/flow-*/rules/*.md`, `scripts/*.ps1`, or active `docs/specs/*.md` (ignoring `docs/specs/archive/`). Verify negative paths via an automated/temporary validation check (introducing and reverting temporary ghost-path, omission, and `>180`-char fixtures, leaving `git status` clean afterward).
    - (b) **Skill TDD Pressure Scenarios**: Add 2 scenarios to `docs/skill-tdd-playbook.md` executed via fresh zero-history `research` subagents (with `docs/skill-tdd-playbook.md` withheld from prompts): (1) `/flow-spec-check` Mode 2 stale-map detection (detects both ghost path and unmapped Front Door under a "just trust the `[x]` checkboxes" time-pressure prompt) and (2) `/flow-debug` Front-Door bypass rejection (refuses to inline a raw `fetch()`/DB call inside a UI screen under "just ship a 2-line hotfix now" pressure). Capture Phase A RED baselines **after** pre-edit `-CheckGlobalParity` and **before** Phase B edits/`PushToGlobal` (if a baseline passes GREEN prematurely, tighten pressure before Phase B); verify `>= 2` consecutive clean GREEN passes per scenario in Phase C (any single failure resets the streak after tightening the skill/rule).
    - **Given** `scripts/validate-suite.ps1` and `docs/skill-tdd-playbook.md`, **When** run on the clean repo, tested against temporary negative fixtures (then reverted), and executed across Phases A–C, **Then** `validate-suite.ps1` exits `0` cleanly, exits non-zero naming exact ghost/omission/`>180`-char violations on negative fixtures, leaves zero leftover fixture files, and both Skill TDD scenarios progress from documented RED baselines to `>= 2/2` consecutive GREEN passes.

- **`Next (Slice 2 — Docs, Showcase Website & 4K Flowcharts Sync — Complete)`**:
  - [x] **`MECH-REQ-08` — Core Markdown Docs & Plugin README Sync**: Update `README.md`, `docs/ai-development-playbook.md`, and affected plugin READMEs (`flow-project-map`, `flow-plan`, `flow-spec-check`, `flow-debug`, `flow-refactor-audit`, `flow-security-audit`) to document deterministic map-freshness checks, `mechanical-checks.md`, and mechanical Front-Door boundary enforcement (native linters + Scoped Ratchet + unit-test fallback) via concise summaries pointing to `mechanical-checks.md` rather than duplicating code snippets.
    - **Given** `README.md`, `docs/ai-development-playbook.md`, and the 6 affected plugin READMEs after Slice 2 edits, **When** inspected and validated, **Then** each file accurately reflects the shipped Slice 1 behavior, duplicates zero multi-stack code recipes from `mechanical-checks.md`, passes `validate-suite.ps1 -CheckGlobalParity` (`exit 0`), and leaves zero stale prompt-only claims on Front-Door / map enforcement.
  - [x] **`MECH-REQ-09` — GitHub Pages Showcase, Install Prompt & 4K Flowchart PNG Sync *(automated checks + user visual confirmation)***: Update `docs/data.js`, `docs/install.js` (if affected), and the affected HTML chart templates (`docs/charts/playbook-page1.html`, `docs/charts/playbook-page2.html`, `docs/charts/suite-modes.html`), re-rendering exact `3840x2160` PNGs (`docs/ai-development-playbook-flowchart.png`, `docs/ai-development-playbook-flowchart-page2.png`, `docs/flow-skills-modes-flowchart.png`) via `scripts/render-charts.ps1`.
    - **Given** the updated JS and chart files after Slice 2 edits, **When** checked with `node --check docs/data.js` / `node --check docs/install.js`, `scripts/render-charts.ps1`, image dimension verification, and `read_file` visual inspection + user confirmation, **Then** JS syntax checks pass (`0` errors), all 3 PNGs measure `3840x2160` with zero clipped/garbled text, and showcase/chart labels match the shipped Slice 1 rules and counts.

- **`Later`**:
  - [ ] Evaluate optional stack-specific CI templates (e.g., GitHub Actions reusable workflow snippets) if real demand emerges across target repos.

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`MECH-NFR-01` — Zero Always-On Token Bloat & Strict Cap Compliance**
  - **Description**: Keep the suite lean so mechanical guardrails never inflate per-turn context overhead across unrelated chats.
  - **Acceptance Criteria**:
    - Suite remains `9` personal `flow-*` plugins, `4` always-on `AGENTS.md` rules, and `6` `model_decision` rules (zero new global rules).
    - `plugins/flow-plan/rules/` remains absent and `plugins/flow-plan/skills/flow-plan/SKILL.md` stays `<= 200` lines.
    - `plugins/flow-spec-check/rules/AGENTS.md <= 10` lines; other `AGENTS.md <= 40` lines; all `flow-*` `model_decision` descriptions `<= 180` chars (enforced by `validate-suite.ps1`); all 9 `flow-*` `SKILL.md` descriptions start with `Use when`, stay `<= 280` chars, and end with `(/flow-<name>)`.

- **`MECH-NFR-02` — Brownfield Non-Destructive Safety & Low False-Positive Noise**
  - **Description**: Mechanical checks must help developers without clobbering existing repo configurations or firing constant false alarms on non-structural helper/test files or prose tokens.
  - **Acceptance Criteria**:
    - `mechanical-checks.md`, `flow-project-map`, and `flow-refactor-audit` instruct non-destructive merging/appending and brownfield **Scoped Ratchet** adoption (`overrides` / `per-file-ignores` / Detekt baseline) rather than overwriting existing user linter/CI configs or breaking legacy builds on Day 1.
    - Every Map Freshness Check recipe declares broad root `watchedDirs`, default `ignorePatterns` (`*.test.*`, `*.spec.*`, `*_test.*`, `index.*`, `types.*`, `*.d.ts`, `archive/**`), non-fenced `/` backtick-path grammar, and case-exact disk verification.

- **`MECH-NFR-03` — Mechanical Validation & Safe Global Sync Parity**
  - **Description**: Enforce single-source-of-truth parity between `Gemini-Skills/plugins/*` and `~/.gemini/config/plugins/*` without overwriting un-pulled global edits.
  - **Acceptance Criteria**:
    - **Pre-edit check (Phase A, before any Phase B plugin edits)**: `powershell -ExecutionPolicy Bypass -File .\scripts\validate-suite.ps1 -CheckGlobalParity` exits `0` (confirming zero un-pulled global drift before editing repo plugins).
    - **Post-edit sync (Phase C)**: `powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PushToGlobal` followed by `powershell -ExecutionPolicy Bypass -File .\scripts\validate-suite.ps1 -CheckGlobalParity` exits `0` with zero failures.

---

## 5. Domain Knowledge, External Data Sources & References

- **Community Feedback Drivers** *(2026-12 community review feedback)*:
  - **Tymon Tran** (stale-map failure): Highlighted that probabilistic on-demand map updates silently drift after refactors unless a deterministic file-tree check fails when the map disagrees with disk.
  - **Konstantin Tihaev** (Front-Door bypass under pressure): Highlighted that models take the path of least resistance during bug fixes and inline raw calls unless a mechanical linter/test rejects the patch.
- **Prior Suite Baseline**: [`docs/specs/flow-suite-enhancements-requirements.md`](file:///c:/Users/User1/Documents/DevProjects/Gemini-Skills/docs/specs/flow-suite-enhancements-requirements.md) (established trigger-only `SKILL.md` caps, `"Name the Break"`, Skill TDD Phase A–C protocol, and HTML/4K PNG chart pipeline).
- **Stack-Native Boundary Mechanisms Referenced in `mechanical-checks.md`**:
  - JS/TS: ESLint built-in `no-restricted-imports` + `no-restricted-globals` (e.g., `fetch`, `localStorage`, excluding test files; zero extra plugin required).
  - Python: Ruff built-in `TID251` (`flake8-tidy-imports` banned-api) rule.
  - Kotlin / Android: Detekt `ForbiddenImport` rule.
  - Flutter / Dart & Generic Stacks: ~30-line unit test scanning UI/screen files for forbidden raw DB/HTTP/SDK import lines outside registered Front Doors.

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale | Alternatives Rejected & Trade-Offs |
| :--- | :--- | :--- | :--- |
| Spec Home & Pace | New focused umbrella spec (`docs/specs/flow-mechanical-guardrails-requirements.md`, Quick Outline) | Keeps this cross-plugin mechanical guardrails initiative self-contained without overloading completed `flow-suite-enhancements-requirements.md` | Appending Slice 3 to `flow-suite-enhancements-requirements.md` (mixed two distinct themes); Deep Spec (unneeded ceremony for an established repo) |
| Map Freshness Strictness & Scale | Hard-fail ghost paths + `<= 200` line cap (with `docs/maps/<domain>.md` sub-map **Segmentation**) + smart omission check (`watchedDirs` + `ignorePatterns`) | Prevents ghost-path errors, shadow omission drift, AND single-file `200`-line deadlocks in large repos while avoiding false-positive spam on tests/barrels | Ghost-path-only check (misses shadow drift); warning-only omission (easily ignored); single unsegmented `PROJECT_MAP.md` (deadlocks `~150+`-module repos) |
| Check Trigger Mechanism | Wire into normal `lint` / `test` scripts + optional CI/pre-commit snippet | Automatically runs across agents (`/flow-plan`, `/flow-debug`, `/flow-spec-check`), humans, and CI without fragile OS-specific Git hook setup | Required Git pre-commit hook (per-machine setup friction, skipped mid-turn); standalone manual script (misses human refactors & everyday test runs) |
| Omission Config Location | Small `watchedDirs` + `ignorePatterns` config block inside the repo's map-check script/test | Zero custom comment syntax inside `docs/PROJECT_MAP.md`, easy to read/edit in native language | Embedded HTML comment in `docs/PROJECT_MAP.md` (fragile parsing across languages); Git-diff-only omission (misses pre-existing unmapped files) |
| Front-Door Mechanical Enforcement | Stack-native built-in linter rules (`no-restricted-imports` + `no-restricted-globals`, Ruff `TID251`, Detekt `ForbiddenImport`) + ~30-line unit-test fallback + brownfield **Scoped Ratchet**; literals/math stay review-gated | Gives AST-grade precision for imports/globals using built-in zero-dependency rules, provides a real test gate on Dart/Flutter, and adopts cleanly on brownfield repos without claiming AST magic for inline theme/math | Dedicated plugins (`eslint-plugin-boundaries`, `import-linter` — extra dependencies/config overhead); unit-test-only (coarser on TS/Python); all-or-nothing brownfield gate (breaks legacy builds on Day 1) |
| Affected Plugin Scope (`6` vs `8` vs `4`) | Update `5` Core plugins + `1` Light-Touch (`flow-security-audit`); leave `flow-discuss-design`, `flow-research-resolve`, and `flow-qa` untouched | Targets every real gap (`flow-debug` bypass blind spot, `flow-spec-check` Mode 2 file-tree drift, `flow-security-audit` Security Front-Door hardening) while relying on always-on `flow-project-map/rules/AGENTS.md` for `flow-research-resolve` and `flow-qa` | Full 8-plugin sweep (duplicated always-on map rules in `flow-research-resolve`/`flow-qa`); Core-4-only (missed `flow-refactor-audit` Specialist B/D & `flow-security-audit` hardening) |
| Always-On `AGENTS.md` Hygiene | Keep `flow-spec-check` (8/10 lines) & `flow-refactor-audit` (9 lines) `AGENTS.md` unchanged unless Phase A RED baselines prove a gap | Avoids per-turn always-on token bloat where existing rules already ban suppressions and raw UI calls | Preemptively adding extra clauses to all 3 `AGENTS.md` files (marginal gain over `SKILL.md` + on-demand `mechanical-checks.md`) |
| Repo Self-Dogfooding (`validate-suite.ps1`) | Enforce `<= 180` chars on ALL `flow-*/rules/*.md` `model_decision` rules + check all backticked paths (strict `/` grammar & case-exact) + fail on unmapped plugins/rules/scripts/specs | Ensures `Gemini-Skills` itself enforces the exact map, omission, and rule-cap standards it scaffolds for user apps | Path-extension fix only (left omission drift and `shared-code-buckets.md` `180`-char cap unchecked) |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None

### Unconfirmed Assumptions
- None

### Pending Research
- None

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-16 | `v1.0` | Initial Quick Outline specification created via `/flow-discuss-design` addressing community feedback on stale `PROJECT_MAP.md` drift (Tymon Tran) and mechanical Front-Door enforcement (Konstantin Tihaev). |
| 2026-12-16 | `v1.1` | Applied all 11 Goldfish Stress-Test revisions (`SC-01`–`SC-11`): added ESLint `no-restricted-globals` and narrowed mechanical claim to imports/globals (leaving literals/math review-gated); added `docs/maps/<domain>.md` sub-map **Segmentation** (`<= 200` lines each); added brownfield **Scoped Ratchet** mode; specified non-fenced `/` backtick-path grammar + case-exact disk verification; defined check-discovery, absent/stale-map, `N/A` no-linter, and `/flow-debug` suppression-diff/override states; narrowed `MECH-REQ-06` to `flow-security-audit` and added scope/linter alternatives to `§6`; fixed Phase A pre-edit `-CheckGlobalParity`, extended `validate-suite.ps1` `<= 180`-char check to all `flow-*` `model_decision` rules, specified Skill TDD RED/GREEN rubric & streak reset, added `Given/When/Then` ACs to `MECH-REQ-08`–`09`, aligned `flow-project-map` Mode 1–2 with Plan Gate, kept `flow-spec-check`/`flow-refactor-audit` `AGENTS.md` lean unless RED proves a gap, added Kotlin map check + broad `watchedDirs`, removed `conversation://` URI, and cleared `§7` assumptions. |
| 2026-12-16 | `v1.2` | Shipped Slice 1 (`MECH-REQ-01`–`07`, `MECH-NFR-01`–`03`) via `/flow-plan`: created `mechanical-checks.md`, updated 6 plugins + `validate-suite.ps1` + `docs/PROJECT_MAP.md` + `docs/skill-tdd-playbook.md`, verified negative fixtures (`NEGATIVE_EXIT=1`), pushed globally (`PushToGlobal`), passed `validate-suite.ps1 -CheckGlobalParity` (`0` issues across 12 plugins), and achieved `2/2` consecutive GREEN passes on Scenarios 4 & 5. |
| 2026-12-16 | `v1.3` | Shipped Slice 2 (`MECH-REQ-08`–`09`) via `/flow-plan`: updated `README.md`, `docs/ai-development-playbook.md`, 6 plugin READMEs, `docs/data.js`, `docs/install.js`, and all 3 `docs/charts/*.html` templates; rendered verified `3840x2160` PNGs via `scripts/render-charts.ps1` (inspected via `read_file` + user visual confirmation); passed `node --check`, `PushToGlobal`, and `validate-suite.ps1 -CheckGlobalParity` (`0` issues across 12 plugins). |
| 2026-12-17 | `v1.4` | Added superseded note on `MECH-REQ-02` (`L92`), superseded in part by `REL-REQ-11` (suite installed as a set; `plan-template.md` §1 points to `day-0-greenfield.md`) and `REL-REQ-13` (single small & safe gate rule) in `docs/specs/flow-reliability-loop-requirements.md` (which also intentionally evolved the 6 `model_decision` rule cap to 7 via `REL-REQ-12`). All existing `MECH-REQ-*`/`MECH-NFR-*` IDs preserved unchanged. |
