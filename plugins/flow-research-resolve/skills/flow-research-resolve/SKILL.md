---
name: flow-research-resolve
description: >-
  Use when investigating how existing code works, debugging multi-file or
  shared-module issues, or comparing technical solution options before making
  code changes (/flow-research-resolve)
---

# Flow Research & Resolve (`/flow-research-resolve`)

Investigate how an existing feature, bug, or workflow actually works in code right now, explain the "As-Is" mechanics in plain language with visual flows and verified `file:line` citations, collaboratively evaluate concrete solution options, and transition cleanly to a workspace resolution spec or a direct `implementation_plan.md`.

*(Note: For obvious, localized `<= 2` production-file error messages, stack traces, build/lint errors, or failing tests, use **`/flow-debug`** instead for Anchor-First fast triage.)*

---

## Hard Guardrail: 100% Read-Only During Research & Discussion

- **NEVER create, edit, or delete application source code, tests, scripts, database rules, or build/package configuration** during `/flow-research-resolve` investigation and discussion turns (Steps 0–3)—except inside an explicit user-selected **`Try it safely first`** experiment (capped at 3 attempts and undone before wrap-up).
- **Permitted file writes are strictly limited to**:
  1. The live **Research & Resolution Board** artifact (`<appDataDir>/brain/<conversation-id>/research-resolution-board.md`)
  2. Upon user sign-off in **Step 4**, either:
     - **Wrap-Up Choice A**: `<workspace>/docs/specs/<slug>-resolution.md`
     - **Wrap-Up Choice B**: `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (followed by the `plugins/flow-research-resolve/rules/AGENTS.md` approval gate)
     - **Wrap-Up Choice C (`Save findings & undo experiment`)**: records experiment findings in `docs/specs/<slug>-resolution.md`, previews & undoes all experiment edits via `reliability-loop.md` § Revert, and deletes `refs/flow/experiment/<id>`
- **Read-Only Plan Mode Handling**:
  - During Steps 0–3, if Plan Mode denies `write_file` for `research-resolution-board.md`, present the structured Board inline in chat so Plan Mode stays active until Step 4.
  - At **Step 4 Choice B**, if Plan Mode denies `write_file` for `implementation_plan.md`, follow the Read-Only Plan Mode hand-off and `"More to discuss"` pause in `plugins/flow-research-resolve/rules/AGENTS.md`; **NEVER** start execution before explicit `Approve`.

---

## Interactive Clickable Questioning Protocol (`ask_question`)

Use `ask_question` across Steps 0, 2, 3, and 4:
1. **Chat Explanation + Mirrored Summary**: Present full plain-language context ("As-Is" mechanics, trade-offs, blast radius) and a concise mirrored question summary in chat above the cards.
2. **Adaptive Batching**: Send **1–4** questions in one `ask_question` call (drop to **1** when a foundational choice gates downstream questions or needs a trace first).
3. **Option Hygiene**: Crisp unnumbered labels; never add `"Other"`. Prefix `(Recommended)` first only on clear engineering winners (neutral on UX/product choices). Use `is_multi_select: true` where multiple apply; plain text *only* when open-ended.

---

## Step 0: Workspace Precondition & Fast-Path Registry Discovery

1. **Verify Active Codebase Workspace**: Check `<user_information>`; if no workspace or code exists, stop and ask the user to open one (use `/flow-discuss-design` for greenfield design).
2. **Consult Fast-Path Registries & Multi-Package Roots First**:
   - Inspect `docs/PROJECT_MAP.md` first (`SCR-001`+, Shared Front Doors, Smart Doc Index), then `GEMINI.md` (**Screen ID Lookup Table** & **Shared Capabilities Registry**), `docs/specs/`, and legacy `DEBUG_SCREEN_ID_MAP.csv` / `W-SCR-xxx` only if present.
   - **Sibling Shared Packages**: Include imported sibling packages (e.g., `../log_core` or monorepo shared packages) in read-only traces whenever execution crosses boundaries.
3. **Verify Target Clarity**: If the target screen (`SCR-xxx`), feature, file, or symptom is clear, proceed directly to **Step 1**. Only if too vague to locate, mirror 1–2 clarifying questions via `ask_question` (or plain text if open-ended), then trace.

---

## Step 1: Trace-First Autonomous Code & Technical Doc Investigation

Before your first substantive explanation, trace the execution path end-to-end read-only (or via read-only `research` subagent; `search_web` for external SDK/API docs):

1. **Trace the Full Chain**: **Entry Point** (screen/route/CLI/`SCR-xxx`) -> **State & Coordination** (notifier/store/state union or booleans) -> **Domain & Service Layer** (Shared Front Doors, calculators, gateways) -> **Data & External Boundary** (SQLite/Firestore/REST/OS bridge).
2. **Investigation Lens**:
   - **Mode A — Feature Change / Extension**: Trace current flow, `GEMINI.md` Shared Front Doors, state/data owners, and coupling.
   - **Mode B — Complex / Multi-File Bug**: *(Defer localized `<= 2`-file errors to `/flow-debug`.)* Trace symptom through state transitions, async guards (`RequestGuard`, `AsyncSerialQueue`, `AbortController`, listeners), error handling, and data writes to isolate root cause.
   - **Mode C — Complex Workflow / Bottleneck**: Map end-to-end data/state lifecycle to pinpoint duplication, layer leaks, or fragile state machines.
3. **Source-Driven Verification & Evidence**: Check installed versions in manifests (`pubspec.yaml`, `package.json`, `pyproject.toml`, `build.gradle*`) + `search_web` for version-sensitive SDKs, and record verified `file:///...#Lxx-Lyy` links (never guess unverified code).

---

## Step 2: Initialize the Live Research & Resolution Board & Present Findings

1. **Create the Live Board Artifact**:
   - Read [board-template.md](references/board-template.md) and write `<appDataDir>/brain/<conversation-id>/research-resolution-board.md` (`UserFacing: true`, `RequestFeedback: false`)—or present inline in chat if Plan Mode blocks `write_file`.
2. **Explain "As-Is" Behavior**: Use everyday cause-and-effect language anchored with `[file.ext](file:///...#Lxx-Lyy)` links and a Mermaid diagram (`flowchart`, `sequenceDiagram`, or `stateDiagram-v2` with quoted labels) on the Board.
3. **Propose 2–3 Concrete Solution Options**: Populate **2–3 options** per [board-template.md](references/board-template.md) (plain-English how it works, blast radius, pros/cons, regression risk), marking **one `(Recommended)`** with a 1-sentence engineering *Why* per `plugins/flow-refactor-audit/rules/AGENTS.md` while staying neutral on pure product/UX trade-offs.
4. **Present Findings & Launch Clickable Decision Cards**:
   - Do **not** repeat the Board verbatim in chat (unless Plan Mode denied `write_file`), but summarize "As-Is" mechanics, option trade-offs & blast radius, and mirrored questions above the `ask_question` call (1 Option picker + 1–3 focused questions, max 4; drop to 1 if gating).

---

## Step 3: Interactive Discussion Loop & Seamless Follow-Up Tracing

Conduct a focused back-and-forth discussion using the **Interactive Clickable Questioning Protocol** (1–4 adaptive `ask_question` cards per turn, mirrored in chat) to refine and lock in the solution:

1. **Auto-Trace Follow-Up Local Code & External Technical Docs**:
   - Whenever a question arises during discussion (*"What else calls that method?"*, *"Does the backup restore or Wear OS companion touch this state?"*, *"Does the SDK support X?"*), **automatically run a targeted read-only code trace or `search_web` technical documentation lookup** right away.
   - Update `research-resolution-board.md` with the newly verified findings and `file:line` citations (or note the update inline in chat if read-only Plan Mode blocks `write_file`).
2. **Steward the 4-Point Foundation & Reuse Check**:
   - As the user converges on a preferred option, populate the **4-Point Foundation & Reuse Check** on the Board per `plugins/flow-research-resolve/rules/AGENTS.md` (and legacy `DEBUG_SCREEN_ID_MAP.csv` only if present).
   - Use `is_multi_select: true` on `ask_question` cards whenever multiple edge cases, states, or behaviors apply together; fall back to plain text *only* for open-ended prompts with no sensible preset options.
3. **Proactive Readiness Check**:
   - As soon as the "As-Is" mechanics are clear and the user has selected (or converged on) a solution approach (or feasibility question), include a clickable readiness card via `ask_question` offering **`Save resolution spec`** (Choice A), **`Generate implementation_plan.md`** (Choice B), **`Try it safely first`** (Choice C — 3-attempt in-place experiment backed by `refs/flow/experiment/<id>`, never merged directly), or **`More to discuss`** (follow the `"More to discuss"` pause in `plugins/flow-research-resolve/rules/AGENTS.md`, then return cleanly when ready).

---

## Step 4: Dual Wrap-Up Hand-Off (Workspace Resolution Spec vs. Direct `implementation_plan.md`)

When the user confirms the chosen solution, present the **Choice A** vs. **Choice B** wrap-up fork via clickable `ask_question` (if not already selected in Step 3), then execute their chosen deliverable:

### Choice A: Save a Workspace Resolution Specification (`docs/specs/<slug>-resolution.md`)
- Best when the user wants a permanent, version-controlled technical resolution record in the repository or plans to run `/flow-plan` in a separate session.
- Read [resolution-template.md](references/resolution-template.md) and write `<workspace>/docs/specs/<slug>-resolution.md` (creating `docs/specs/` if needed).
- Preserve all verified "As-Is" `file:line` citations, the Mermaid flow diagram, the locked solution design, exact file touchpoints, the 4-point Foundation & Reuse Check, verification cases, and any remaining open questions.
- Provide a clickable link to `docs/specs/<slug>-resolution.md` and end with this harmonized closing block:
  - **Next Steps**: Run **`/flow-plan`** referencing `@docs/specs/<slug>-resolution.md` (or built-in `/plan` as fallback) to plan & build the resolution.
  - **Session Hygiene**: *Tip: run `/compact keep docs/specs/<slug>-resolution.md, chosen option, and touchpoint paths` (CLI) or start `/flow-plan` in a fresh chat referencing `@docs/specs/<slug>-resolution.md`.*

### Choice B: Generate `implementation_plan.md` Directly (Ready to Build Now)
- Best when the user wants to move immediately into implementation after approving the plan.
- Read [resolution-template.md](references/resolution-template.md) (§2) and follow `plugins/flow-research-resolve/rules/AGENTS.md` (including Read-Only Plan Mode hand-off if `write_file` is blocked). Write `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) structured per [resolution-template.md](references/resolution-template.md) §2 (including the 4-Point Check per `plugins/flow-research-resolve/rules/AGENTS.md`, `shared_core -> app` ordering, and `firestore-rules-author` delegation).
- Present the `Approve` / `More to discuss` gate and **STOP AND WAIT** per `plugins/flow-research-resolve/rules/AGENTS.md` (on `"More to discuss"`, pause per that rule, then re-present the gate, switch to Choice A `docs/specs/<slug>-resolution.md`, or cancel). **NEVER** execute workspace edits until explicit `Approve` arrives in a subsequent turn (even after `/grill-me`).
- **Next Steps & Session Hygiene (`PLAN-REQ-08`)**: After execution & verification complete post-`Approve`, close with:
  - **Next Steps**: Run **`/flow-qa`** or **`/flow-spec-check`** Mode 2 if validating against a spec, or continue with **`/flow-plan`** for the next slice.
  - **Session Hygiene**: *Tip: stay in this warm chat for direct follow-up fixes in the same files, or `/compact keep verified changes and open decisions` / start a fresh chat for unrelated work.*

### Choice C: Safe Experiment (`Try it safely first` -> `Save findings & undo experiment`)
- Follow [resolution-template.md](references/resolution-template.md) (§3) and `reliability-loop.md` § Checkpoint recipe / § Revert: take `refs/flow/experiment/<id>` first (no branch), allow **at most 3 attempts in place** (stop and write findings at 3 failures), and on **`Save findings & undo experiment`** write findings to `docs/specs/<slug>-resolution.md`, preview and undo all experiment edits via `§ Revert` (keeping untouched paths unchanged), and delete `refs/flow/experiment/<id>`. **Never** merge experiment code directly—rebuild any winning approach cleanly via `/flow-plan` with tests first.
