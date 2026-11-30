---
name: flow-spec-check
description: >-
  Zero-history Goldfish spec stress-testing, spec-vs-code drift & Execution
  Floor checking, and high-stakes Doubt diff verification. Supports Mode 1
  (parallel 3-Goldfish spec stress-test with clickable revision gate), Mode 2
  (REQ/NFR drift & Floor Guard audit routed via docs/PROJECT_MAP.md), and
  Mode 3 (fresh-context adversarial Doubt diff check + Standing Definition of
  Done). Triggered by /flow-spec-check.
---

# Flow Spec Check (`/flow-spec-check`)

Catch spec blind spots before coding, detect spec-to-code drift and quality-floor erosion during or after implementation, and subject high-stakes diffs to fresh-context adversarial scrutiny.

---

## Mandatory Guardrails (Non-Negotiable)

1. **Read-Only Assessment Default**: During assessment in Modes 1, 2, and 3, NEVER create, edit, or delete application source code, tests, config, or specs. Write **only** report artifacts inside `<appDataDir>/brain/<conversation-id>/`.
2. **Explicit Approval for Spec Revisions**: Only edit `docs/specs/*-requirements.md` in Mode 1 or Mode 2 after presenting the report and receiving explicit user selection via `ask_question`. Code fixes are never applied directly—hand them off to `/plan`.
3. **Traceability Preservation (`SPEC-REQ-08`)**: Whenever revising a spec file, NEVER renumber existing `REQ-*` or `NFR-*` IDs. Keep modified IDs in place, assign added items the next sequential unused ID, strike through removed items with a deprecation note, preserve Section 7 unresolved items, and append to Section 8 (*Revision History*).
4. **Zero-History Isolation**: Never leak parent conversation reasoning, author justifications, or leading "is this good?" questions into Goldfish (Mode 1) or Doubt (Mode 3) subagent prompts.

---

## Step 0: Low-Token Workspace Discovery & Mode Routing

1. **Check Workspace Precondition**: Verify an active workspace exists in `<user_information>`. If none is open, ask the user to open a workspace first.
2. **Consult `docs/PROJECT_MAP.md` First**: Read `GEMINI.md` and `docs/PROJECT_MAP.md` (if present) before listing directories or running broad searches, to locate mapped specs, screens (`SCR-xxx`), shared Front-Door modules, and tests in 1 hop.
3. **Locate Inputs**:
   - Find `docs/specs/*-requirements.md` (or target spec path named by the user).
   - Inspect `git status --short` and recent `git diff` / `git log -n 5 --oneline` when assessing code or diffs.
4. **Select Mode** (auto-detect from the user's request; if ambiguous, call `ask_question` with these 3 options):
   - **Mode 1 — Goldfish Spec Stress-Test**: Stress-test a spec with 3 parallel zero-history `research` subagents before `/plan`.
   - **Mode 2 — Spec-vs-Code Drift & Floor Check**: Verify every active `REQ-*`/`NFR-*` Acceptance Criterion against real code/tests and scan for Execution Floor violations.
   - **Mode 3 — High-Stakes Doubt Diff Check**: Subject a targeted diff, risky change, or correctness claim to fresh-context adversarial disproof + Standing Definition of Done verification.

---

## Mode 1: Goldfish Spec Stress-Test

1. **Select Target Spec**: Confirm the target `docs/specs/<slug>-requirements.md` path (if multiple specs exist and none was named, ask via `ask_question`).
2. **Read Reference Rubrics**: Read [goldfish-lenses.md](references/goldfish-lenses.md) and [report-templates.md](references/report-templates.md).
3. **Spawn 3 Parallel Zero-History `research` Subagents**:
   - Invoke 3 `research` subagents in parallel, passing **ONLY**:
     - The target spec file path (and for Goldfish B, permission to search the workspace read-only for existing reusable modules).
     - An explicit zero-history mandate: *"Evaluate strictly from the spec text (and read-only repo search for reuse in Lens B). You have zero parent conversation history and zero author assumptions. Do NOT validate or flatter."*
     - The specific lens prompt from [goldfish-lenses.md](references/goldfish-lenses.md):
       - **Goldfish A — Comprehension & Self-Containment Reader** *(spec-only: Paraphrase First, undefined terms, unstated prerequisites, vague hand-waving)*.
       - **Goldfish B — Contrarian / YAGNI & Alternatives Critic** *(root-problem focus, unnecessary complexity, codebase reuse search, documented Alternatives Considered & concrete rejection trade-offs)*.
       - **Goldfish C — Blind-Spot, UX-State & Contradiction (TRIZ) Critic** *(unmitigated security/scaling/concurrency risks, missing UX/empty/loading/error/offline states, false compromises & TRIZ contradictions with secondary liabilities)*.
4. **Handle Partial Failures Gracefully**:
   - Wait for all 3 subagents. If 1 or 2 subagents fail, error, or time out, do **not** fabricate their findings or discard completed lenses—synthesize the completed lenses and document any missing lens clearly under **Skipped / Incomplete Lenses** in the report.
5. **Synthesize Report Artifact**:
   - Write `<appDataDir>/brain/<conversation-id>/spec_stress_test_report.md` (`UserFacing: true`, `RequestFeedback: false`) using the Mode 1 template in [report-templates.md](references/report-templates.md):
     - Include **Paraphrase Check** (Goldfish A's paraphrase vs. spec intent), **Must Fix** (blockers/critical gaps), **Worth Considering** (major/simplification/TRIZ suggestions), **Intentional Trade-Offs** (evaluated and intentionally accepted), and **Skipped / Incomplete Lenses** (if any).
     - Every finding must cite exact section headings or line ranges and propose a concrete plain-English edit.
6. **Interactive Revision Gate**:
   - Call `ask_question` offering clickable choices:
     - `(Recommended) Apply all Must Fix revisions to the spec`
     - `Choose specific Must Fix / Worth Considering items to apply`
     - `Dismiss — keep report only (no spec changes)`
   - If the user chooses to apply revisions, edit `docs/specs/<slug>-requirements.md` cleanly following **Guardrail 3 (Traceability Preservation)** and update Section 8 (*Revision History*).

---

## Mode 2: Spec-vs-Code Drift & Floor Check

1. **Read Templates & Rubrics**: Read [goldfish-lenses.md](references/goldfish-lenses.md) (Floor Guard checklist) and [report-templates.md](references/report-templates.md).
2. **Route via `docs/PROJECT_MAP.md`**:
   - Open the target `docs/specs/<slug>-requirements.md` (or all active specs if auditing a milestone).
   - Use `docs/PROJECT_MAP.md` first to jump straight to mapped screens (`SCR-xxx`), Shared Front-Door modules, and tests; use targeted `rg`/`grep` only for unmapped symbols.
3. **Verify Every Active `REQ-*` & `NFR-*` Acceptance Criterion**:
   - Inspect real source files and test files (never rely on memory or docstrings alone).
   - Classify each criterion honestly with verified `file:line` citations:
     - **`Implemented`**: Fully present in code and backed by passing/relevant verification.
     - **`Partial`**: Core path exists, but specific acceptance criteria, edge states, or tests are missing.
     - **`Missing`**: Specified in the doc, absent from code.
     - **`Diverged`**: Implemented differently than specified (behavior, schema, or architecture mismatch).
     - **`Built But Unspecified`**: Substantial implemented behavior/module in scope with no corresponding spec requirement.
4. **Run Execution Floor Guard Scan**:
   - Inspect `git diff` (or target module files if working tree is clean) for Floor Guard violations:
     - New lint/type/coverage/security suppressions (`@ts-ignore`, `eslint-disable`, `// ignore:`, `# noqa`, `# type: ignore`, `istanbul ignore`, `nosemgrep`).
     - Skipped, commented-out, or deleted tests (`.skip`, `xit`, `xtest`, `skip=True`, `@pytest.mark.skip`, `Skip(...)`).
     - Weakened assertions, empty `catch` blocks swallowing errors, or unimplemented `TODO`/`NotImplemented` stubs.
   - Run the project's fast lint/type/test check if safe and read-only, recording observed pass/fail output.
5. **Write Drift Report & Offer Next Steps**:
   - Write `<appDataDir>/brain/<conversation-id>/spec_drift_report.md` (`UserFacing: true`, `RequestFeedback: false`).
   - Call `ask_question` with clickable next steps:
     - `(Recommended) Hand code gaps & Floor violations to /plan`
     - `Sync spec to match intentional code changes (preserving immutable IDs)`
     - `Keep report only (no changes)`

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
   - Spawn a read-only `research` subagent with the adversarial disproof prompt from [goldfish-lenses.md](references/goldfish-lenses.md) (*"Assume the author is overconfident. Find issues—do NOT validate or summarize..."*), passing **only** `ARTIFACT` + `CONTRACT`.
4. **Reconcile Findings & Run Standing Definition of Done**:
   - Re-read the actual code against every reviewer finding and classify in strict precedence order:
     1. **`Contract Misread`** (contract was ambiguous—clarify contract)
     2. **`Valid + Actionable`** (real defect/risk requiring code or test fix)
     3. **`Valid Trade-Off`** (real risk explicitly accepted with documented rationale)
     4. **`Noise`** (false positive given broader verified context—explain why)
   - Verify **Standing Definition of Done** + **Floor Guard** items (runtime/test/lint evidence observed, edge cases handled, no suppressions/stubs/debug leftovers).
   - *(Bounded Loop)*: Never exceed 3 review cycles on the same unit; escalate unresolved substantive findings to the user.
5. **Write Doubt Diff Report**:
   - Write `<appDataDir>/brain/<conversation-id>/doubt_diff_report.md` (`UserFacing: true`, `RequestFeedback: false`) with a clear ship/hold verdict and clickable `ask_question` next step if `Valid + Actionable` findings remain (*Hand fixes to `/plan`* vs. *Accept trade-offs & keep report*).
