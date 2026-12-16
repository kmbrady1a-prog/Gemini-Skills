---
name: flow-spec-check
description: >-
  Use when stress-testing a draft requirements spec before coding, auditing
  implementation against specs for drift or quality shortcuts, or vetting a
  high-stakes diff (/flow-spec-check)
---

# Flow Spec Check (`/flow-spec-check`)

Catch spec blind spots before coding, detect spec-to-code drift and quality-floor erosion during or after implementation, and subject high-stakes diffs to fresh-context adversarial scrutiny.

---

## Mandatory Guardrails (Non-Negotiable)

1. **Read-Only Assessment Default**: During assessment in Modes 1, 2, and 3, NEVER create, edit, or delete application source code, tests, config, or specs. Write **only** report artifacts inside `<appDataDir>/brain/<conversation-id>/`.
2. **Explicit Approval for Spec Revisions**: Only edit `docs/specs/*-requirements.md` in Mode 1 or Mode 2 after presenting the report and receiving explicit user selection via `ask_question`. Code fixes are never applied directly—hand them off to `/flow-plan` (or `/plan` for ad-hoc non-feature housekeeping).
3. **Traceability Preservation (`SPEC-REQ-08`)**: Whenever revising a spec file, NEVER renumber existing `REQ-*` or `NFR-*` IDs. Keep modified IDs in place, assign added items the next sequential unused ID, strike through removed items with a deprecation note, preserve unresolved items in the spec's *Open Questions / Unconfirmed Assumptions / Pending Research* section (when present, regardless of section number), and append to its *Revision History* section.
4. **Zero-History Isolation**: Never leak parent conversation reasoning, author justifications, or leading "is this good?" questions into Goldfish (Mode 1) or Doubt (Mode 3) subagent prompts.

---

## Step 0: Low-Token Workspace Discovery & Mode Routing

1. **Check Workspace Precondition**: Verify an active workspace exists in `<user_information>`. If none is open, ask the user to open a workspace first.
2. **Consult `docs/PROJECT_MAP.md` First**: Read `GEMINI.md` and `docs/PROJECT_MAP.md` (if present) before listing directories or running broad searches, to locate mapped specs, screens (`SCR-xxx`), shared Front-Door modules, and tests in 1 hop.
3. **Locate Inputs**:
   - Find `docs/specs/*-requirements.md` (or target spec path named by the user).
   - Inspect `git status --short` and recent `git diff` / `git log -n 5 --oneline` when assessing code or diffs.
4. **Select Mode** (auto-detect from the user's request; if ambiguous, call `ask_question` with these 3 options):
   - **Mode 1 — Goldfish Spec Stress-Test**: Stress-test a spec with 3 parallel zero-history `research` subagents before `/flow-plan`.
   - **Mode 2 — Spec-vs-Code Drift & Floor Check**: Verify every active `REQ-*`/`NFR-*` Acceptance Criterion against real code/tests and scan for Execution Floor violations.
   - **Mode 3 — High-Stakes Doubt Diff Check**: Subject a targeted diff, risky change, or correctness claim to fresh-context adversarial disproof + Standing Definition of Done verification.

---

## Mode 1: Goldfish Spec Stress-Test

1. **Select Target Spec**: Confirm the target `docs/specs/<slug>-requirements.md` path (if multiple specs exist and none was named, ask via `ask_question`).
2. **Read Reference Rubrics**: Read [goldfish-lenses.md](references/goldfish-lenses.md) and [report-templates.md](references/report-templates.md).
3. **Spawn 3 Parallel Zero-History `research` Subagents**:
   - Invoke 3 `research` subagents in parallel with an explicit zero-history mandate (*"Evaluate strictly from the target spec text. You have zero parent conversation history and zero author assumptions. Do NOT validate or flatter."*):
     - **Goldfish A (Comprehension & Self-Containment Reader)** (`Model: "flash"` — fast-tier literal reader, unless the user requests all-frontier): receives **only** the target spec file path (no codebase search).
     - **Goldfish B (Contrarian / YAGNI & Alternatives Critic)** (`Model: "inherit"` — deep architectural reasoning): receives the target spec file path plus read-only code/module search segmented exclusively to implementation files and shared Front-Door modules (**explicitly excluding `docs/specs/*`, `README.md`, and rationale logs**) to catch reuse opportunities without leaking author bias.
     - **Goldfish C (Blind-Spot, UX-State & Contradiction/TRIZ Critic)** (`Model: "inherit"` — deep edge-case & contradiction reasoning): receives **only** the target spec file path (no codebase search).
     - Pass each subagent **only its own assigned lens section** from [goldfish-lenses.md](references/goldfish-lenses.md) (do not paste unrelated mode/lens blocks).
4. **Handle Partial & Total Failures Gracefully**:
   - Wait for all 3 subagents. If 1 or 2 subagents fail, error, or time out, do **not** fabricate their findings or discard completed lenses—synthesize the completed lenses and document any missing lens clearly under **Skipped / Incomplete Lenses** in the report. If all 3 subagents fail, halt and report the failure instead of recommending spec changes on an empty report.
5. **Synthesize Report Artifact**:
   - Write `<appDataDir>/brain/<conversation-id>/spec_stress_test_report.md` (`UserFacing: true`, `RequestFeedback: false`) using the Mode 1 template in [report-templates.md](references/report-templates.md):
     - Include **Paraphrase Check** (Goldfish A's paraphrase vs. spec intent), **Must Fix** (blockers/critical gaps), **Worth Considering** (major/simplification/TRIZ suggestions), **Intentional Trade-Offs** (evaluated and intentionally accepted), and **Skipped / Incomplete Lenses** (if any).
     - Every finding must cite exact section headings or line ranges and propose a concrete plain-English edit.
6. **Interactive Revision Gate**:
   - Call `ask_question` offering clickable choices:
     - `(Recommended) Apply all Must Fix revisions to the spec`
     - `Choose specific Must Fix / Worth Considering items to apply`
     - `Dismiss — keep report only (no spec changes)`
     - `More to discuss` *(emits a brief plain-chat prompt with no `ask_question` cards and zero spec edits, waits for the user's free-text reply, discusses freely, and returns to this revision gate or exits cleanly)*
   - If the user chooses to apply revisions, edit `docs/specs/<slug>-requirements.md` cleanly following **Guardrail 3 (Traceability Preservation)** and update its *Revision History* section.

---

## Mode 2: Spec-vs-Code Drift & Floor Check

1. **Read Templates & Rubrics**: Read [goldfish-lenses.md](references/goldfish-lenses.md) (Floor Guard checklist) and [report-templates.md](references/report-templates.md).
2. **Route via `docs/PROJECT_MAP.md` & Run Map-vs-File-Tree Integrity Check**:
   - Open the target `docs/specs/<slug>-requirements.md` (or all active specs if auditing a milestone).
   - If `docs/PROJECT_MAP.md` is absent, log `Missing PROJECT_MAP.md` as an informational note/gap without crashing and proceed via targeted search.
   - When `docs/PROJECT_MAP.md` exists, run the repo's configured map-freshness check (`package.json`, `pyproject.toml`, `flutter test`, CI script) OR directly verify every non-fenced backticked path containing `/` (plus root files; stripping `#L...`/`:line` anchors) case-exactly against disk, verify `<= 200` lines per map file (including linked `docs/maps/<domain>.md` sub-maps), and scan mapped `watchedDirs` / `git diff` for newly added unmapped screens, Front Doors, or active specs. Report any ghost paths, case mismatches, or unmapped structural files explicitly under **Real Gaps** in `spec_drift_report.md` (never dismiss them as optional housekeeping), then use the verified map to jump straight to screens (`SCR-xxx`), Shared Front-Door modules, and tests.
3. **Verify Every Active `REQ-*` & `NFR-*` Acceptance Criterion & Split Discrepancies (`SPEC-REQ-09`)**:
   - **Treat `[x]` Checkboxes as Unverified Claims**: Never trust existing `[x]` slice/requirement checkboxes at face value—verify real source files and tests before confirming satisfaction. Recognize explicit `(automated checks + user visual confirmation)` annotations on non-automatable visual/device UI criteria once automated checks are verified.
   - Classify each criterion honestly with verified `file:line` citations:
     - **`Implemented`**: Fully present in code and backed by passing/relevant verification.
     - **`Partial`**: Core path exists, but specific acceptance criteria, edge states, or tests are missing.
     - **`Missing`**: Specified in the doc, absent from code.
     - **`Diverged`**: Implemented differently than specified (behavior, schema, or architecture mismatch).
     - **`Built But Unspecified`**: Substantial implemented behavior/module in scope with no corresponding spec requirement.
   - Group findings cleanly into **Real Gaps to Fix** (missed/broken requirements or Floor Guard violations -> hand off to `/flow-plan` or `/flow-debug`) vs. **Intentional Evolution** (accepted live tweaks -> 1-click living-spec sync & verified `[x]` checkbox update preserving immutable IDs per Guardrail 3).
4. **Run Execution Floor Guard & Boundary Erosion Scan**:
   - Inspect `git diff` (or target module files if working tree is clean) for Floor Guard violations:
     - New lint/type/coverage/security suppressions (`@ts-ignore`, `eslint-disable`, `// ignore:`, `# noqa`, `# type: ignore`, `istanbul ignore`, `nosemgrep`).
     - **Boundary-Rule Erosion**: Deleted, commented-out, or weakened Front-Door boundary checks (`no-restricted-imports`, `no-restricted-globals`, `TID251`, `ForbiddenImport`, architecture-boundary tests) or unauthorized additions to `ignorePatterns` / brownfield legacy-ratchet lists.
     - Skipped, commented-out, or deleted tests (`.skip`, `xit`, `xtest`, `skip=True`, `@pytest.mark.skip`, `Skip(...)`).
     - Weakened assertions, empty `catch` blocks swallowing errors, or unimplemented `TODO`/`NotImplemented` stubs.
   - Run the project's fast lint/boundary/map/test check if safe and read-only (`N/A` if no supported linter/runner), recording observed pass/fail output.
5. **Write Drift Report & Offer Next Steps**:
   - Write `<appDataDir>/brain/<conversation-id>/spec_drift_report.md` (`UserFacing: true`, `RequestFeedback: false`).
   - Call `ask_question` with clickable next steps:
     - `(Recommended) Hand Real Gaps & Floor violations to /flow-plan (or /flow-debug)`
     - `Sync Intentional Evolution to living spec & update verified [x] checkboxes (immutable IDs)`
     - `Keep report only (no changes)`
     - `More to discuss` *(emits a brief plain-chat prompt with no `ask_question` cards and zero spec edits or `/flow-plan` hand-off, waits for free-text reply, discusses freely, and returns to this gate or exits cleanly)*

---

## Mode 3: High-Stakes Doubt Diff Check

1. **Read Rubrics & Templates**: Read [goldfish-lenses.md](references/goldfish-lenses.md) (Doubt Diff Reviewer & Standing Definition of Done) and [report-templates.md](references/report-templates.md).
2. **Extract `ARTIFACT` + `CONTRACT` (Strip Reasoning)**:
   - Identify the target diff, function, or high-risk change (auth, security rules, data migration, concurrency, billing, irreversible operation). If the diff is huge (`> ~400–500` changed lines), decompose into focused units first.
   - Assemble:
     - **`ARTIFACT`**: Exact diff or target code snippet plus relevant callers/guards/tests.
     - **`CONTRACT`**: Exact `REQ-*`/`NFR-*` acceptance criteria, invariants, or constraints it must satisfy.
   - **Strip parent reasoning and unverified `CLAIM` assertions** so the reviewer is not primed to agree.
3. **Invoke Fresh-Context Adversarial Doubt Reviewer**:
   - Spawn a read-only `research` subagent with `Model: "inherit"` (high-stakes adversarial reasoning) and the Doubt Diff Reviewer prompt from [goldfish-lenses.md](references/goldfish-lenses.md) (*"Assume the author is overconfident. Find issues—do NOT validate or summarize..."*), passing **only** `ARTIFACT` + `CONTRACT` (omit unrelated mode rubrics). If the Doubt subagent fails or times out, record the coverage gap explicitly and halt instead of issuing a `Ready to Proceed` verdict.
4. **Reconcile Findings & Run Standing Definition of Done**:
   - Re-read the actual code against every reviewer finding and classify in strict precedence order:
     1. **`Contract Misread`** (contract was ambiguous—clarify contract)
     2. **`Valid + Actionable`** (real defect/risk requiring code or test fix)
     3. **`Valid Trade-Off`** (real risk explicitly accepted with documented rationale)
     4. **`Noise`** (false positive given broader verified context—explain why)
   - Verify **Standing Definition of Done** + **Floor Guard** items (runtime/test/lint evidence observed, edge cases handled, no suppressions/stubs/debug leftovers, no Front-Door bypasses via raw imports/globals/inline literals, and no weakened boundary rules).
   - *(Bounded Loop)*: Never exceed 3 review cycles on the same unit; escalate unresolved substantive findings to the user.
5. **Write Doubt Diff Report**:
   - Write `<appDataDir>/brain/<conversation-id>/doubt_diff_report.md` (`UserFacing: true`, `RequestFeedback: false`) with a clear ship/hold verdict and clickable `ask_question` next step whenever `Valid + Actionable` findings or failed DoD/Floor gates remain:
     - `Hand fixes to /flow-plan`
     - `Accept trade-offs & keep report`
     - `More to discuss` *(emits a brief plain-chat prompt with no `ask_question` cards and zero edits or `/flow-plan` hand-off, waits for free-text reply, discusses freely, and returns to this gate or exits cleanly)*

---

## End-of-Run `Next Steps` & Session Hygiene (`PLAN-REQ-08`)

End every completed run with this concise 2–3 line block:
- **Next Steps**: *Mode 1* -> run **`/flow-plan`** (or `/flow-security-audit` Mode 1 for auth/API specs); *Mode 2* -> run **`/flow-plan`** / **`/flow-debug`** for Real Gaps or **`/flow-qa`** if clean; *Mode 3* -> apply fixes via **`/flow-plan`** or proceed to ship.
- **Session Hygiene**: *Tip: stay in this warm chat if applying spec revisions right here, or run `/compact keep <report/spec decisions>` / start `/flow-plan` in a fresh chat referencing `@docs/specs/<slug>-requirements.md`.*
