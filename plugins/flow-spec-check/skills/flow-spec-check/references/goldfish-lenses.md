# Goldfish Lenses, Doubt Reviewer & Floor Guard Rubrics

> **Open-Source Attribution & Licenses**:
> - Goldfish isolation mandates, Comprehension, Zoom-Out, Design Critic, Inventive Catalyst (TRIZ), Feature Spec Standard, Zoom-Out Standard, and Drift taxonomy adapted from [`google/elephant-goldfish-model`](https://github.com/google/elephant-goldfish-model) (Apache License 2.0).
> - Execution Floor Guard, Anti-Rationalization patterns, Standing Definition of Done, and Doubt-Driven adversarial disproof & reconciliation precedence adapted from [`addyosmani/agent-skills`](https://github.com/addyosmani/agent-skills) (MIT License).

---

## Shared Mandates (Apply to All Subagents & Checks)

1. **Strict Read-Only Protocol**: Subagents have no write/edit permissions; inspect only and return findings.
2. **Zero-History Goldfish Isolation**: Evaluate strictly from the provided spec path or `ARTIFACT + CONTRACT`. Never assume unstated parent-chat context, author intent, or unwritten decisions.
3. **No Sycophancy & Plain English**: Skip praise, filler, and tool narration. State real-world impact in plain English and cite exact section headings, line ranges, or `file:line` references for every finding.
4. **Explicit Pass Rule**: If thorough examination reveals no issues for a vector, state `"No issues found after thorough examination"` rather than inventing nitpicks.

---

## Mode 1: Parallel Goldfish Spec Stress-Test Lenses

### Goldfish A — Comprehension & Self-Containment Reader *(Spec-Only)*
**Scope**: Read **only** the target `docs/specs/<slug>-requirements.md` file (do not inspect external chat history or source code to fill gaps).
1. **Paraphrase First**: Write 2–5 sentences under **What this proposes** and **How it works, per this spec**. If a section cannot be paraphrased coherently, flag it as **Must Fix**. *(The author compares the paraphrase against intent—a wrong paraphrase is a finding.)*
2. **Undefined / Unlinked Concepts**: Flag project-specific terms, acronyms, IDs, or subsystems used without an inline definition or local link (do not flag standard software engineering terms).
3. **Assumed Prerequisites & Hand-Waving**: Flag hidden setup steps or vague phrases (e.g., *"handled automatically"*, *"synced in the background"*) that omit *how* or *when* they happen.
4. **Acceptance Criteria Testability**: Flag vague criteria that an engineer or QA test could not objectively verify pass/fail.

### Goldfish B — Contrarian / YAGNI & Alternatives Critic
**Scope**: Read the target spec **and** search implementation/Front-Door code read-only (`docs/PROJECT_MAP.md` first, then targeted search across source modules—explicitly excluding `docs/specs/*`, `README.md`, and rationale logs to preserve zero-history isolation).
1. **Context Sufficiency & Root Problem**: Can you tell *what* is being solved and *why*? Does the design fix the root problem rather than patching a symptom?
2. **The Alternatives Rule**: Does Section 6 (*Decision Rationale Log*) or Section 5 prove that viable alternatives were considered and rejected with concrete technical/cost/scope trade-offs—not just one unexamined path?
3. **YAGNI & Premature Complexity**: Flag abstractions, config flags, queues, or future-proofing built for unconfirmed speculative requirements.
4. **Codebase Reuse**: When the spec proposes new modules, utilities, or flows, verify via read-only repo search whether an existing Front-Door module or utility already solves it.
5. **Anti-Weeds (Altitude Check)**: Flag specs drifting into low-level helper function names or loop pseudocode instead of system boundaries, contracts, and data flows.

### Goldfish C — Blind-Spot, UX-State & Contradiction (TRIZ) Critic
**Scope**: Read the target spec critically for failure modes, state coverage, and unexamined architectural trade-offs.
1. **Risks & Limits**: Are failure modes, security/auth boundaries, data integrity, concurrency/idempotency, and scaling limits explicitly called out and mitigated?
2. **UX & Lifecycle State Completeness**: For UI or interactive workflows, check whether **empty, loading/saving, error, offline/retry, cancellation/back-button, and partial-failure** states are specified—not just the happy path.
3. **Contradiction & False-Compromise Check (TRIZ)**: Verify whether a genuine technical contradiction exists (improving X degrades Y) where the spec surrenders to an unexamined compromise.
   - If the design is already balanced, state `"No false compromise detected"`.
   - If a real contradiction exists, suggest a concrete pattern (**Segmentation, Extraction, Preliminary Action, Beforehand Cushioning, Inversion, Dynamics, Blessing in Disguise, Intermediary, Self-Service, Cheap Dispensables**) and **explicitly state its secondary operational liabilities**.

---

## Mode 2: Execution Floor Guard Scan Patterns

Follow `reliability-loop.md` § Cheat scan for suppressions, skipped/deleted tests, weakened assertions, empty `catch` blocks, production `TODO`/`FIXME`/`NotImplemented` stubs, silent post-`tests-red` test edits, and hook tampering, plus:
- **Boundary-Rule & Map-Check Erosion**: Commented-out/removed `no-restricted-imports`, `no-restricted-globals`, `TID251`, `ForbiddenImport`, or boundary unit tests; unauthorized expansion of `ignorePatterns` or brownfield legacy-ratchet lists; stale ghost paths or unmapped structural files in `docs/PROJECT_MAP.md`.
- **Test Quality ("Name the Break")**: Flag mirror assertions (computing `expected` via production logic), mock-only tests on the system under test, brittle change-detector tests, or tests lacking a concrete named regression—while respecting `test-quality.md` Allowed Boundaries (external I/O fakes asserting real SUT behavior, round-trip/invariant/independent-oracle tests, scoped pre-refactor characterization tests).
- **Anti-Rationalization Check**:

| Common Excuse | Reality |
| :--- | :--- |
| "I'll fix lint/tests later" | Deferred red checks become permanent rot; fix now or ask. |
| "This check is a false positive" | Prove why and get explicit user approval before suppressing. |
| "Looks simple enough to skip testing" | Confidence correlates poorly with bugs; run the verification. |
| "One failing test won't hurt" | Stop new edits immediately until the suite is green. |

---

## Mode 3: High-Stakes Doubt Diff Reviewer & Standing Definition of Done

### Embedded Form (Called by `/flow-plan` & `/flow-debug` on Risk Zones)
When a cycle diff matches `reliability-loop.md` § Risk zones (by path or diff keywords), run Mode 3 automatically before close-out options:
- **Model Tier**: `inherit` or stronger tier (never weaker).
- **Inputs**: Reasoning-stripped `ARTIFACT` (diff vs `refs/flow/before/<id>`), `CONTRACT` (active `REQ-*`/`NFR-*` or goal), and matching attacker checklist from `/flow-security-audit` (`universal-redteam-lenses.md` + stack overlays)—omit builder reasoning.
- **Output**: Return reconciled findings to the caller to handle inside its existing close-out card (`Valid + Actionable` withholds working checkpoint until fixed or accepted as `Valid Trade-Off`); do **not** pop a separate card or write a standalone report.

### Adversarial Doubt Prompt (Pass `ARTIFACT` + `CONTRACT` Only; Append `ATTACKER_CHECKLIST` in Embedded Mode)
```text
Adversarial review. Find what is wrong with this artifact.
Assume the author is overconfident. Look for:
- Unstated assumptions or invariants the compiler/type-checker cannot verify
- Edge cases, error paths, or unexpected inputs not handled
- Hidden coupling, shared mutable state, race conditions, or non-idempotent retries
- Ways the CONTRACT could be violated under failure or concurrency
- Existing workspace conventions or security boundaries this might break
- Tests that pass without proving behavior (mirror assertions, SUT mock-only theater, or missing regression intent per `test-quality.md`)

Do NOT validate. Do NOT summarize. Do NOT flatter.
Find concrete issues with file:line evidence, or state explicitly that you cannot find any after thorough examination.

ARTIFACT: <targeted diff / function + callers/guards/tests>
CONTRACT: <exact REQ/NFR acceptance criteria & invariants>
ATTACKER_CHECKLIST: <matching /flow-security-audit red-team checklist when embedded>
```
*(Never pass the parent agent's reasoning or unverified `CLAIM` to the reviewer.)*

### Findings Reconciliation Precedence
Classify every reviewer finding by re-reading the real code/spec in strict order:
1. **Contract Misread**: Reviewer flagged something because the provided `CONTRACT` was ambiguous—clarify contract first.
2. **Valid + Actionable**: Real bug, missing edge guard, or contract violation requiring a fix.
3. **Valid Trade-Off**: Real limitation whose fix cost exceeds risk—document explicitly for the user.
4. **Noise**: False positive given verified context the reviewer lacked—explain why briefly.

### Standing Definition of Done Checklist (Mode 3 Gate)
- [ ] **Correctness**: Contract acceptance criteria met; runtime/test behavior verified (not just compiled/typechecked); edge & error paths covered; existing tests pass.
- [ ] **Quality & Floor**: Passes `reliability-loop.md` § Cheat scan (no suppressions, skipped tests, stubs, weakened assertions, empty `catch`), no dead code/debug logs; lint/format clean; tests name the break and assert real behavior (no mirror/mock-only theater).
- [ ] **Integration & Safety**: Works with callers/shared Front Doors (zero bypassed imports/globals/inline theme or math, zero weakened boundary rules), migrations/backward compatibility accounted for, untrusted input/auth/secrets reviewed.
