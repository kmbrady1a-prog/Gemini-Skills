# Flow Refactor & Health Audit (`/flow-refactor-audit`)

A stack-agnostic, multi-lens architectural, state-machine, shared-code, concurrency, data-integrity, and security audit plugin for Antigravity.

## Key Capabilities

- **Always-On Architectural Guardrails (`rules/AGENTS.md`) + 4 On-Demand Topic Rules**: Enforces 5 universal Layer 1 core invariants (One Front Door & Reuse, explicit state unions, async safety & observability, data/security parity, and modularity) paired with 4 `model_decision` topic rules (`shared-code-buckets.md` with mechanical import/global boundary & brownfield **Scoped Ratchet** enforcement, `storage-data-integrity.md`, `ui-screens-and-debug-ids.md`, and `day-0-greenfield.md` with deterministic map & boundary checks).
- **Universal Core + Stack Overlays**: Works out of the box on *any* programming language (Dart, TypeScript/JavaScript, Python, C#, Kotlin, Rust, Go, etc.) and *any* storage structure (Relational SQL, Document/NoSQL, or Local Files & APIs), while automatically loading deep platform overlays for **Android / Flutter** and **Web / Firestore**.
- **3 Audit Modes**:
  1. **Module Lock-In** — Fast 5-minute hardening check on a newly prototyped feature or screen before moving on.
  2. **Pit-Stop Audit** — Periodic sweep over recent commits and their shared dependencies after ~4–5 features or a design pivot.
  3. **Deep Overhaul Audit** — Full codebase-wide scan across all **17 lenses** using **4 Parallel Specialist Subagents** (Specialist B audits barrel files & recommends brownfield **Scoped Ratchet** boundary rules; Specialist D verifies `docs/PROJECT_MAP.md` case-exactly against disk and flags missing automated map checks) so micro screen bugs never get buried under macro architecture findings.
- **17 Inspection Lenses**:
  1. Implicit State Machines & Dead-End UI
  2. Async Races, Leaks & Double-Taps
  3. Data Integrity & Multi-Layer Security Parity (Client Rules + Server/Function Auth)
  4. Monoliths, Duplication & Dead Code
  5. Offline, Multi-Device & API Idempotency/Resilience
  6. Production & Agent Readiness (`AX` — `GEMINI.md` / Screen ID maps)
  7. Architectural Drift & Layer Boundaries
  8. Business Rules & Workflow Consistency
  9. Schema Evolution & Backward Compatibility
  10. Error Handling & Observability
  11. Performance, Render Hygiene & Query/Billing Efficiency
  12. Accessibility & UX Consistency
  13. Configuration & Feature Lifecycle
  14. Dependency & Supply-Chain Health
  15. Testability & Regression Protection
  16. Operational Recovery & Change Safety
  17. Shared Code, Design Tokens & "One Front Door Per Capability"

## Built-In Safety Workflow

1. **100% Read-Only Assessment First**: Scans code without making any edits and writes an evidence-backed `refactor_audit_report.md` artifact (`Confirmed Defect` vs. `Probable Risk` vs. `Improvement Opportunity`, rated `P0`–`P3` with separate `Effort` and `Regression Risk`).
2. **You Pick the Scope**: Choose Full Two-Phase Refactor, P0/P1 Stabilization Only, or Audit Report Only.
3. **Git Restore Point & Characterization Tests**: Before modifying code, drafts an `implementation_plan.md` for approval, records an annotated `pre-refactor-YYYYMMDD` Git restore tag, and writes characterization tests for under-tested fragile paths.
4. **Decision Memory (`docs/audit-history.md`)**: Remembers resolved audits and any trade-offs you explicitly accepted/deferred so future runs don't nag you twice.
