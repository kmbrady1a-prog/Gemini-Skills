# Audit Report Template (`refactor_audit_report.md`)

Write `<appDataDir>/brain/<conversation-id>/refactor_audit_report.md` (`UserFacing: true`, `RequestFeedback: false`) using this structure:

```markdown
# Codebase Health & Refactoring Audit — <Project Name(s)>

> [!NOTE]
> **Read-Only Audit Completed**: Zero workspace files were modified during this inspection.
> - **Audit Mode**: `Module Lock-In` | `Pit-Stop Audit` | `Deep Overhaul Audit`
> - **Detected Stack & Storage**: `<Language(s) / Framework(s)>` + `<SQL / NoSQL / Local Files / Cloud APIs>`
> - **Active Checklists**: `Universal Core (17 Lenses)` + `<Overlay(s) if any>`
> - **Baseline Tooling Health**: Static Analyzer `<X issues>`, Baseline Tests `<Y passed / Z skipped / failed>`, Oversized Files (`>400 LOC`) `<N files>`

---

## 1. Architecture & Shared Front-Door Inventory

| Layer / Capability | Current Pattern(s) Found | Authoritative Front Door | Sync / Drift Status |
| :--- | :--- | :--- | :--- |
| **Theme & Shared UI** | `<e.g., src/theme + shared modals vs. raw hex colors>` | `<Path or Missing>` | `<Clean / Drift>` |
| **Outbound Gateways (SMS/Email/AI)** | `<e.g., smsService.js, geminiClient>` | `<Path or Missing>` | `<Clean / Bypassed>` |
| **Data Access & Migrations** | `<e.g., repositories, SQLite/Firestore>` | `<Path(s)>` | `<Clean / Drift>` |
| **Auth, Roles & Business Rules** | `<e.g., UI checks vs. Cloud Functions / rules>` | `<Path(s)>` | `<Clean / Divergent>` |
| **Screen & Registry Docs** | `<docs/PROJECT_MAP.md / GEMINI.md (legacy DEBUG_SCREEN_ID_MAP.csv if present)>` | `<Path or Missing>` | `<In Sync / Stale>` |

---

## 2. 4-Specialist / 17-Lens Health Scorecard

| Specialist Group | Lenses Evaluated | Grade | Plain-English Summary |
| :--- | :--- | :---: | :--- |
| **A. Micro UI State, UX & Concurrency** | 1, 2, 11-UI, 12 | **A–F** | `<1-sentence summary>` |
| **B. Shared Front Doors, Architecture & Business Rules** | 4, 7, 8, 13, 17 | **A–F** | `<1-sentence summary>` |
| **C. Data Integrity, Schema Evolution, Security & Resilience** | 3, 5, 9, 11-DB | **A–F** | `<1-sentence summary>` |
| **D. Regression Safety, Observability, Supply Chain & Ops/AX** | 6, 10, 14, 15, 16 | **A–F** | `<1-sentence summary>` |

---

## 3. Prioritized Findings Matrix

> [!TIP]
> **Reading This Table**:
> - **Category**: `Confirmed Defect` (broken now), `Probable Risk` (race/edge-case waiting to happen), or `Improvement Opportunity` (cleanup/consistency upgrade).
> - **Priority**: `P0` Critical (Data loss / Security / Billing / Stuck Screen) · `P1` High (Core workflow reliability / Races / Leaks) · `P2` Medium (Duplication / Modularity / Maintainability) · `P3` Low (Minor polish).

| ID | Category | Priority | Effort | Reg. Risk | Lens | Screen ID | Primary File(s) | Plain-English Impact |
| :- | :--- | :-: | :-: | :-: | :--- | :--- | :--- | :--- |
| `REF-001` | `Confirmed Defect` | **P0** | `S` | `Low` | Lens 1 | `SCR-xxx` | [file.ext](file:///path#L10-L45) | `<Plain-English what breaks for the user>` |

---

## 4. Detailed Evidence & Remediation Cards

### `REF-001`: `<Short Descriptive Title>` (`P0` · `Confirmed Defect` · Effort `S` · Regression Risk `Low`)
- **Lens & Screen ID**: Lens `<#>` — `<Lens Name>` · `<SCR-xxx>`
- **Evidence**: Verified at [file.ext](file:///path#L10-L45): `<exact variables, condition, or code behavior observed>`.
- **Plain-English Risk**: `<What happens to a real user, stored data, security, or billing when this triggers>`.
- **Recommended Change**: `<Targeted minimal fix or Front-Door consolidation>`.
- **Behavior-Preservation & Verification Check**:
  - *What existing behavior could this break?* `<Explicit answer>`
  - *How we verify safety*: `<Characterization test + new regression test + manual/build check>`

*(Include a Mermaid `stateDiagram-v2` or `flowchart` whenever visual transitions clarify a broken state or data flow.)*

---

## 5. Previously Accepted / Deferred Decisions (`docs/audit-history.md`)

- `<None yet, or list previously accepted REF-xxx decisions skipped by agreement>`

---

## 6. Skipped / Incomplete Lenses & Coverage Gaps

- `<None — all planned lenses completed, or list any failed/timed-out subagents or uninspected areas>`

---

## 7. Recommended Phased Roadmap

1. **Post-Approval Pre-Flight**: Annotated Git restore tag `pre-refactor-YYYYMMDD` (with `-HHMM` / `-2` suffix on same-day runs) + baseline test snapshot.
2. **Phase 1 — Characterization Tests & Surgical P0/P1 Fixes** (`shared_core -> app`): `<Summary of critical bug/security/race fixes without risky rewrites>`.
3. **Phase 2 — Shared Front Doors, State Unions & Structural Cleanup**: `<Summary of Theme/Front-Door consolidation, explicit state unions, >400-LOC splits, and docs/PROJECT_MAP.md / GEMINI.md / docs/audit-history.md sync>`.
```
