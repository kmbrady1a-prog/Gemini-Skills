---
name: flow-refactor-audit
description: >-
  Use when auditing code health after prototyping a feature, running periodic
  codebase maintenance, or evaluating architectural, state, concurrency, and data
  quality (/flow-refactor-audit)
---

# Flow Refactor & Health Audit (`/flow-refactor-audit`)

Run a systematic, multi-lens health audit and safe refactoring workflow across any codebase—preserving interactive prototyping speed while preventing structural decay, hidden state bugs, and duplicated plumbing.

---

## Mandatory Safeguards (Non-Negotiable)

1. **Read-Only Assessment by Default**: During **Steps 0–2**, NEVER create, edit, or delete application source code, config files, scripts, CI files, or database/security rules. Only the `refactor_audit_report.md` artifact in `<appDataDir>/brain/<conversation-id>/` may be written before the user chooses a scope and approves `implementation_plan.md`.
2. **Evidence Before Recommendations**: Every `REF-xxx` finding MUST cite verified file paths + line ranges (`file:///...#Lxx-Lyy`) observed directly in files/tool output, classify itself honestly as **`Confirmed Defect`**, **`Probable Risk`**, or **`Improvement Opportunity`** (an oversized file alone is an *Opportunity*, not a *Defect*), and rate **Priority (`P0`–`P3`)**, **Effort (`S` / `M` / `L`)**, and **Regression Risk (`Low` / `Medium` / `High`)** separately.
3. **No Speculative Rewrites & Behavior Preservation**: Never recommend rewriting working components merely for style. Every proposed change MUST answer *"What existing behavior could this break, and how will we verify it hasn't?"* and add **characterization tests** first whenever critical behavior lacks test coverage.
4. **Decision Memory (`docs/audit-history.md`)**: Read `<workspace>/docs/audit-history.md` if present. Respect previously accepted/deferred trade-offs (list them briefly under *Previously Accepted Trade-Offs* unless newly broken or worsened).

---

## Step 0: Stack, Database, Registry & Mode Discovery ("Universal Core + Stack Overlays")

1. **Inspect Workspace Registries & History**:
   - Check active workspace(s). Read `docs/PROJECT_MAP.md` (`SCR-001`+) and `GEMINI.md` (**Screen ID Lookup Table** + **Shared Capabilities Registry**) first, plus `docs/audit-history.md` (and legacy `DEBUG_SCREEN_ID_MAP.csv` only if present) so findings map cleanly to exact Screen IDs and known front doors.
2. **Load Layer 1 (Universal Core) + Layer 2 (Auto-Detected Stack Overlays)**:
   - **Always read [universal-core-lenses.md](references/universal-core-lenses.md)** first—it covers all **17 lenses** across *any* language and *any* database structure (**Relational SQL**, **Document/NoSQL**, and **Local Files/APIs**).
   - Inspect project manifests (`pubspec.yaml`, `package.json`, `pyproject.toml`/`requirements.txt`, `*.csproj`/`*.sln`, `Cargo.toml`, `go.mod`, `firebase.json`, `firestore.rules`, `supabase/`, `prisma/`, `dataconnect/`, SQL migrations) to detect language(s), storage model(s), and build/lint/test commands.
   - Layer on deep stack overlays automatically when detected:
     - **Flutter / Dart / Android / Wear OS** (`pubspec.yaml`, `android/`) → read [flutter-android-lenses.md](references/flutter-android-lenses.md).
     - **Web / React / JS / TS / Firebase / Firestore** (`package.json`, `firebase.json`, `firestore.rules`) → read [web-firestore-lenses.md](references/web-firestore-lenses.md).
   - **Multi-Package Workspaces**: If a shared core package exists alongside consuming apps (e.g., `log_core` + `FitLog` + `BiteLog`), scan the shared package alongside the apps and sequence fixes **`shared_core -> apps`**.
3. **Determine Audit Mode** (from user prompt, or call `ask_question` if ambiguous):
   - **Mode 1 — Module Lock-In** *(5-min hardening after prototyping)*: Target a single just-prototyped feature, named `SCR-xxx` screen, or current uncommitted/latest diff + its immediate dependencies.
   - **Mode 2 — Pit-Stop Audit** *(periodic check every ~4–5 features or after a pivot)*: Target files changed across recent commits (last ~5–15 commits) + their shared front doors, state controllers, and security/data boundaries.
   - **Mode 3 — Deep Overhaul Audit** *(full codebase sweep)*: Exhaustive review across all screens, state controllers, shared capabilities, repositories, backend functions, schemas/rules, and release config.

---

## Step 1: Baseline Diagnostics & Parallel 4-Specialist Read-Only Scan

1. **Run Non-Mutating Baseline Diagnostics**:
   - Check `git status --short` (and recent commit list for Pit-Stop mode).
   - Run an early-warning line-count scan for source files exceeding `400` LOC (against the `~400–500 LOC` modularity ceiling, skipping build/vendor folders like `node_modules`, `.dart_tool`, `build`, `dist`).
   - Run the stack's static analyzer/linter (`flutter analyze`, `npm run lint`, `tsc --noEmit`, `ruff check`, `dotnet build`, etc.) and record current baseline test pass/fail status if fast and safe.
2. **Scan with Specialist Lenses** (pass **only each specialist's assigned lens bullets + matching active overlay slice**—never full multi-stack reference docs. For **Mode 3 Deep Overhaul** or broad **Mode 2 Pit-Stop**, invoke 4 parallel read-only `research` subagents; for focused **Mode 2 Pit-Stop** diffs with `<= 5` changed files in a single layer, scale down to 2 focused subagents—1 `inherit` + 1 `flash`—combining A+C and B+D; for 1–3 file **Mode 1 Module Lock-In**, inspect directly or with 1 subagent; if any subagent fails/times out, record it under **Skipped / Incomplete Lenses** and synthesize completed lenses—or halt if all fail):
   - **Specialist A — Micro UI State, UX, Accessibility & Concurrency** *(Lenses 1, 2, 11-UI, 12 — `Model: "inherit"`)*: Implicit/hybrid state machines, competing booleans/nullable sidecars, dead-end UI, simultaneous banners, async races, double-taps, listener/timer leaks, imperative spinner double-pops, background sync clobbering typing, render/`build()` waste, focus/a11y/back-button/viewport gaps.
   - **Specialist B — Shared Front Doors, Architecture Drift & Business Rules** *(Lenses 4, 7, 8, 13, 17 — `Model: "flash"`, unless user requests all-frontier)*: Theme/design-token bypasses, duplicate UI primitives/formatters, screens/scripts bypassing registered Front Doors (raw SMS/email/AI/API/DB calls), missing mechanical Front-Door boundary checks (flagging brownfield repos to adopt a non-destructive **Scoped Ratchet** in Phase 2, and auditing `index.*`/`types.*` files for hidden logic), 3+ competing architectural patterns, inconsistent business math/eligibility/validation across UI vs. backend/exports, >400–500 LOC monoliths, dead code/abandoned scripts, scattered config/retired flags.
   - **Specialist C — Data Integrity, Schema Evolution, Multi-Layer Security & Resilience** *(Lenses 3, 5, 9, 11-DB — `Model: "inherit"`)*: Storage-appropriate atomicity (`writeBatch` vs. `runTransaction` / SQL ACID / temp-file atomic rename), schema-to-model parity, crash-recovery payloads, backward compatibility with older schemaless docs or old backups, client security rules **AND** Cloud Function/Admin SDK/backend auth bypass checks, missing indexes & unbounded read-cost queries, offline/multi-tab/multi-device split-brain, API rate limits & retry idempotency (preventing duplicate SMS/charges).
   - **Specialist D — Regression Safety, Observability, Dependencies & Production/AX Readiness** *(Lenses 6, 10, 14, 15, 16 — `Model: "flash"`, unless user requests all-frontier)*: Empty/swallowed `catch` blocks, missing structured logs/correlation IDs/delivery audit trails, unused/vulnerable dependencies, missing characterization & security-rules tests, unverified backup/restore & unguarded destructive prod scripts, `.env`/secret hygiene, R8/ProGuard/Android release gaps, deterministic case-exact disk verification of `docs/PROJECT_MAP.md` (plus any linked `docs/maps/*.md` sub-maps) and flagging missing automated map-freshness checks, plus `GEMINI.md` drift (and legacy `DEBUG_SCREEN_ID_MAP.csv` if present).

---

## Step 2: Plain-English Audit Report & User Scope Selection

1. Read [audit-report-template.md](references/audit-report-template.md) and write `<appDataDir>/brain/<conversation-id>/refactor_audit_report.md` (`UserFacing: true`, `RequestFeedback: false`).
   - Translate technical issues into plain-English real-world impact (*what breaks for a user, corrupts data, opens a security hole, or spikes a Firebase/API bill*).
   - If the project lacks a `GEMINI.md` **Shared Capabilities Registry** or **Screen ID Lookup Table**, propose creating one cleanly in Phase 2.
2. Call `ask_question` with clear scope options:
   - `(Recommended) Plan Full Phased Refactor (Phase 1: Characterization Tests & P0/P1 Fixes -> Phase 2: Shared Front Doors, State Unions & Structural Cleanup)`
   - `Plan P0 & P1 Stabilization Only (Critical & High-priority defects/security risks only)`
   - `Audit Report Only (Record any accepted deferrals in docs/audit-history.md — make zero code changes, then close with End-of-Run Next Steps below)`
   - `More to discuss` *(emits a brief plain-chat prompt with no `ask_question` cards and zero edits/plan drafting, waits for the user's free-text reply, discusses freely, and returns to scope selection or exits cleanly)*

---

## Step 3: Phased Plan Approval & Pre-Flight Git Restore Point

If the user opts to proceed with fixes:
1. Follow `plugins/flow-research-resolve/rules/AGENTS.md` (including read-only Plan Mode handling): write `implementation_plan.md` ordered strictly by dependency (`shared_core -> app`; `Phase 1: Characterization Tests & Surgical P0/P1 Fixes` -> `Phase 2: Shared Capabilities, Explicit State Unions & Modular Splits`), explicitly detailing **Verification Cases**, **Migration/Rollback Steps**, and any destructive/schema operations requiring separate confirmation, then call `ask_question` (`"Do you approve this implementation plan?"` with neutral `["Approve", "More to discuss"]`, or plain-text fallback if unavailable) and wait. On `"More to discuss"`, emit a brief plain-chat prompt (no cards, zero edits/commands), wait for free-text input, and then update/keep the plan or cancel.
2. **Mandatory Post-Approval Pre-Flight Git Restore Point**: **Only after** explicit `Approve` and *before* editing any source file, verify Git status in every affected repository and create an annotated restore tag (`git tag -a pre-refactor-YYYYMMDD -m "Restore point before flow-refactor-audit execution"`, disambiguating same-day collisions with `-HHMM` or `-2`). If the working tree has uncommitted edits, warn and confirm stashing/checkpointing first; if not a Git repo, warn and ask confirmation before proceeding without a tag. Push tags to remote **only** if the user explicitly asks.
3. **Firestore Security Rule Mandate**: Whenever `firestore.rules` must be created or modified, strictly delegate rules authoring to the `firestore-rules-author` specialist subagent; if `firestore-rules-author` is unavailable in the environment, stop and report the blocked `firestore.rules` changes rather than editing directly.

---

## Step 4: Test-Gated Execution, Registry Sync & `docs/audit-history.md` Update

1. Execute one phase/sub-phase at a time. Run characterization tests *before* structural splits on fragile modules.
2. End every sub-phase with a mandatory green verification gate (static analyzer/linter at `0` issues + passing test suite) before advancing. If a sub-phase breaks baseline tests or fails verification, halt and offer user-confirmed rollback guidance to the restore tag. When moving between major phases (`Phase 1` → `Phase 2`) in a long session, suggest a focused `/compact keep pre-refactor tag, Phase 1 verified files, and Phase 2 plan steps` (CLI) or starting Phase 2 in a fresh chat pointing at `implementation_plan.md`.
3. Synchronize `docs/PROJECT_MAP.md` (`SCR-001`+) and `GEMINI.md` (**Screen ID Lookup Table** + **Shared Capabilities Registry**; and legacy `DEBUG_SCREEN_ID_MAP.csv` only if present) for all added, split, or updated modules.
4. Create or append an entry in `<workspace>/docs/audit-history.md` recording the audit date, mode, `pre-refactor-YYYYMMDD` tag, resolved `REF-xxx` items, and any items the user explicitly accepted/deferred.

---

## End-of-Run `Next Steps` & Session Hygiene (`PLAN-REQ-08`)

End every completed run (both `Audit Report Only` and Step 4 execution) with this concise 2–3 line block:
- **Next Steps**: *After execution* -> run **`/flow-qa`** to verify end-to-end behavior, or **`/flow-project-map`** (*Mode 3: Health Check*) if files/modules moved; *Audit Report Only* -> revisit deferred items in `docs/audit-history.md` or run **`/flow-plan`** when ready.
- **Session Hygiene**: *Tip: stay in this warm chat for immediate follow-up fixes in the same files, or `/compact keep pre-refactor tag, verified files, and remaining items` / start a fresh chat for the next feature.*
