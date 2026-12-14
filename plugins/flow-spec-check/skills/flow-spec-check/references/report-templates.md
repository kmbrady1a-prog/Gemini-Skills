# Report Templates (`/flow-spec-check`)

> **Attribution**: Report structures synthesize concepts from [`google/elephant-goldfish-model`](https://github.com/google/elephant-goldfish-model) (Apache 2.0) and [`addyosmani/agent-skills`](https://github.com/addyosmani/agent-skills) (MIT).

Write the active mode's report to `<appDataDir>/brain/<conversation-id>/` with `UserFacing: true` and `RequestFeedback: false`. Keep explanations plain-English and cite exact section headings, line ranges, or `file:line` references.

---

## Template 1: `spec_stress_test_report.md` (Mode 1 — Goldfish Spec Stress-Test)

```markdown
# Goldfish Spec Stress-Test Report

- **Target Spec**: [<filename>](file:///<abs-path>)
- **Lenses Completed**: Goldfish A (Comprehension), Goldfish B (Contrarian/YAGNI), Goldfish C (Blind-Spot & TRIZ)
- **Overall Verdict**: `Ready for /flow-plan` | `Needs Revisions First`

---

## 1. Paraphrase Check (Goldfish A — Zero-History Reader)

- **What this proposes (per spec text)**: <2–5 sentence summary from Goldfish A>
- **How it works (per spec text)**: <2–5 sentence summary from Goldfish A>
- **Intent Match**: `Matches Intent` | `Mismatch Detected — see Must Fix`

---

## 2. Must Fix (Blockers & Critical Clarity / Risk Gaps)

| ID | Lens | Section / Line | Plain-English Issue | Recommended Spec Revision |
| :--- | :--- | :--- | :--- | :--- |
| `SC-01` | Goldfish A/B/C | `<Heading / Lxx>` | <What a fresh engineer or user would misread or hit> | <Exact concrete edit preserving REQ/NFR IDs> |

*(Write "None" if no blockers were found.)*

---

## 3. Worth Considering (Simplifications, YAGNI & TRIZ Contradictions)

| ID | Lens | Section / Line | Opportunity / False Compromise | Suggested Improvement & Secondary Trade-Off |
| :--- | :--- | :--- | :--- | :--- |
| `SC-02` | Goldfish B/C | `<Heading / Lxx>` | <Over-engineering, reuse candidate, or TRIZ contradiction> | <Simpler option / pattern + explicit operational cost> |

---

## 4. Intentional Trade-Offs (Acknowledged)

- <Valid trade-off already documented or intentionally accepted in the spec>

---

## 5. Skipped / Incomplete Lenses

- <List any subagent that failed or timed out and why; write "None — all 3 Goldfish lenses completed" if all succeeded.>
```

---

## Template 2: `spec_drift_report.md` (Mode 2 — Spec-vs-Code Drift & Floor Check)

```markdown
# Spec-vs-Code Drift & Execution Floor Report

- **Target Spec(s)**: [<filename>](file:///<abs-path>)
- **Routing Source**: `docs/PROJECT_MAP.md` *(or direct workspace scan if absent)*
- **Checkbox & Summary**: `<X Implemented | Y Partial | Z Missing | W Diverged | U Built But Unspecified | F Floor Violations | [x] Verified / (automated checks + user visual confirmation) / Unverified>`

---

## 1. Requirement, Slice Checkbox & Evolution Traceability

| ID | Requirement / Slice | Status | Code / Test Evidence | Classification (`Real Gap` vs. `Intentional Evolution`) |
| :--- | :--- | :--- | :--- | :--- |
| `REQ-01` | <Title / `[x]` claim> | `Implemented` / `Partial` / `Missing` / `Diverged` | [`file`](file:///<abs-path>#L10-L25) | <"Matches spec" / `Real Gap (-> /flow-plan or /flow-debug)` / `Intentional Evolution (-> sync spec)`> |

---

## 2. Built But Unspecified (Undocumented Behavior)

- **<Component / Behavior>** ([`file`](file:///<abs-path>#L1-L40)): <Plain-English description of implemented functionality missing from the spec, or "None detected.">

---

## 3. Execution Floor Guard Findings

| Type | Location | Snippet / Pattern | Impact |
| :--- | :--- | :--- | :--- |
| Suppression / Skipped Test / `TODO` Stub / Empty `catch` | [`file`](file:///<abs-path>#L55) | `<pattern>` | <Why this weakens the quality floor> |

*(Write "Clean — no Execution Floor violations detected in scanned scope." if none found.)*

---

## 4. Baseline Checks Observed

- `<command>`: `<passed / failed / not run — exact scope>`
```

---

## Template 3: `doubt_diff_report.md` (Mode 3 — High-Stakes Doubt Diff Check)

```markdown
# High-Stakes Doubt Diff Report

- **Target Artifact**: `<diff / module / PR scope>`
- **Contract**: `<REQ-* / NFR-* / invariants checked>`
- **Overall Verdict**: `Ready to Proceed` | `Hold — Actionable Findings`

---

## 1. Adversarial Doubt Findings (Reconciled)

| ID | Classification | Location | Plain-English Risk / Issue | Action / Rationale |
| :--- | :--- | :--- | :--- | :--- |
| `DD-01` | `Valid + Actionable` / `Valid Trade-Off` / `Contract Misread` / `Noise` | [`file`](file:///<abs-path>#L20-L35) | <Failure mode or invariant risk> | <Concrete fix, documented trade-off, or why noise> |

*(Write "No issues found after thorough adversarial examination." if clean.)*

---

## 2. Standing Definition of Done & Floor Gate

| Gate | Status | Observed Evidence |
| :--- | :--- | :--- |
| Correctness & Edge Cases | `Pass` / `Fail` | <Tests/runtime check observed or missing edge case> |
| Execution Floor (No Suppressions / Skipped Tests / Stubs / Debug Logs) | `Pass` / `Fail` | <Diff scan result> |
| Lint / Typecheck / Build | `Pass` / `Fail` / `N/A` | <Exact command + outcome> |
| Integration, Backward Compat & Security | `Pass` / `Fail` | <Caller/auth/migration verification> |
```
