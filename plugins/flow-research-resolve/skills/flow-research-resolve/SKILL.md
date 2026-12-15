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

- **NEVER create, edit, or delete application source code, tests, scripts, database rules, or build/package configuration** during `/flow-research-resolve` investigation and discussion turns (Steps 0–3).
- **Permitted file writes are strictly limited to**:
  1. The live **Research & Resolution Board** artifact (`<appDataDir>/brain/<conversation-id>/research-resolution-board.md`)
  2. Upon user sign-off in **Step 4**, either:
     - **Wrap-Up Choice A**: `<workspace>/docs/specs/<slug>-resolution.md`
     - **Wrap-Up Choice B**: `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (immediately followed by `ask_question` with neutral `Approve` / `More to discuss` before any application code is touched)
- **Read-Only Plan Mode Handling**:
  - During active research and discussion turns (Steps 0–3), if Antigravity's read-only Plan Mode hook denies `write_file` for `research-resolution-board.md`, present the structured Board inline in chat so Plan Mode stays active until Step 4.
  - At **Step 4 Choice B**, if Plan Mode denies `write_file` for `implementation_plan.md`, perform the strict **Artifact-Only `exit_plan_mode` Hand-Off**: instruct the execution turn to **ONLY** write `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) AND immediately call `ask_question` (`"Do you approve this implementation plan?"` with `["Approve", "More to discuss"]`, or plain-text fallback if unavailable), make zero workspace edits or shell commands, and end the turn so `implementation_plan.md` opens in the left-hand Artifacts column for user review. Stay strictly read-only through any `"More to discuss"` pause (re-entering Plan Mode if supported; inline fallback if `write_file`/`exit_plan_mode` fails), and **NEVER** start execution before explicit `Approve`.

---

## Interactive Clickable Questioning Protocol (`ask_question`)

Use `ask_question` as the primary interactive UI across Steps 0, 2, 3, and 4 instead of plain-text-only questionnaires:

1. **Full Chat Explanation + Mirrored Summary**: Before calling `ask_question`, present the full plain-language explanation ("As-Is" mechanics, trade-offs, blast radius) **and** a concise mirrored summary of the questions in chat right above the clickable cards so the transcript stays self-contained and readable before and after clicking.
2. **Adaptive Batching (1–4 Cards per Turn)**: Send **1–4 clickable questions** per turn in a single `ask_question` call; drop to **1 clickable question** whenever a single foundational decision gates downstream questions or requires a follow-up code trace first.
3. **Option Hygiene**: Use crisp, unnumbered option labels and **never** manually add `"Other"` (Antigravity's UI adds numbering and `"Other"` automatically). Prefix `(Recommended)` first whenever an option clearly wins on engineering best practices (stay neutral on pure product/UX preferences). Set `is_multi_select: true` whenever multiple behaviors or edge cases apply together. Fall back to plain text *only* for truly open-ended prompts with no sensible preset options.

---

## Step 0: Workspace Precondition & Fast-Path Registry Discovery

1. **Verify Active Codebase Workspace**:
   - Check `<user_information>` for an active project workspace folder.
   - If **no workspace is open** (or the workspace has no code to investigate): Stop immediately, explain that `/flow-research-resolve` investigates existing project code (whereas `/flow-discuss-design` handles greenfield app design), and ask the user to open the target project workspace first.
2. **Consult Fast-Path Registries & Multi-Package Roots First**:
   - Before running broad filesystem or grep searches, inspect the project's fast-lookup files if present:
     - `docs/PROJECT_MAP.md` first (`SCR-001`+ screens, Shared Front-Door modules, and Smart Doc Index)
     - `GEMINI.md` (**Screen ID Lookup Table** and **Shared Capabilities Registry**) and `docs/specs/`
     - Legacy/workspace-specific maps only if present (e.g., `DEBUG_SCREEN_ID_MAP.csv` or `W-SCR-xxx` web screen IDs)
   - **Sibling Shared Package Awareness**: If the workspace imports a sibling shared package (such as `../log_core` in `FitLog`/`BiteLog` or a monorepo shared package), include the shared package in your read-only trace whenever execution or shared Front Doors cross package boundaries.
3. **Verify Target Clarity**:
   - **Default (Trace First)**: If the user's prompt identifies a screen (`SCR-xxx`), feature, symptom, file, or workflow well enough to locate in code, proceed immediately to **Step 1** without asking preliminary questions.
   - **Ambiguous Target Only**: Only if the prompt is too vague to know which subsystem or symptom to trace, mirror **1–2 brief clarifying questions** in chat and call `ask_question` (1–2 cards) when plausible targets exist (or fall back to plain text if completely open-ended), then proceed to **Step 1**.

---

## Step 1: Trace-First Autonomous Code & Technical Doc Investigation

Before writing your first substantive explanation, trace the relevant execution path end-to-end using read-only tools (or the read-only `research` subagent for broad multi-file traces, and `search_web` when external SDK/API/platform documentation is needed):

1. **Trace the Full Execution Chain**:
   - **Entry Point**: Screen / widget / component / route / CLI or background trigger (`SCR-xxx` where applicable).
   - **State & Coordination**: State notifier / controller / store / discriminated state union (or competing boolean flags).
   - **Domain & Service Layer**: Shared Front Doors, pure calculators, parsers, or external gateways.
   - **Data & External Boundary**: Repository / SQLite / Firestore / REST API / hardware or OS bridge.
2. **Adapt the Investigation Lens to the User's Scenario**:
   - **Mode A — Feature Change / Extension**: Trace how the feature works today, which shared Front Doors (`GEMINI.md`) it uses, where state and data live, and what constraints or coupling affect the desired change.
   - **Mode B — Complex / Multi-File Bug or Unexpected Behavior**: *(For obvious `<= 2` production-file errors or failing tests, defer to `/flow-debug`.)* Trace the exact symptom back through state transitions, async concurrency guards (`RequestGuard`, `AsyncSerialQueue`, `AbortController`, listeners), error handling, and data queries/writes to isolate the verified root cause.
   - **Mode C — Complex Workflow / Architectural Bottleneck**: Map the end-to-end data and state lifecycle across modules, pinpointing duplicated logic, layer-boundary leaks, or state-machine fragility.
3. **Source-Driven Doc Verification**:
   - Before relying on framework/SDK behavior or recommending version-sensitive fixes, check exact installed versions in workspace manifests (`pubspec.yaml`, `package.json`, `pyproject.toml`, `build.gradle*`, etc.) and verify official docs via `search_web` rather than trusting stale memory.
4. **Record Exact Evidence**:
   - Capture verified `file:///...#Lxx-Lyy` line ranges for every key step in the chain. Never guess or paraphrase unverified file behavior.

---

## Step 2: Initialize the Live Research & Resolution Board & Present Findings

1. **Create the Live Board Artifact**:
   - Read [board-template.md](references/board-template.md) and write `<appDataDir>/brain/<conversation-id>/research-resolution-board.md` (`UserFacing: true`, `RequestFeedback: false`). If read-only Plan Mode blocks `write_file`, present the structured Board sections (As-Is flow, Mermaid diagram, `file:line` links, and 2–3 options) inline in chat so Plan Mode stays active until Step 4.
2. **Explain "As-Is" Code Behavior in Plain Language + Visual & Clickable Evidence**:
   - **Assume the user prefers plain, everyday cause-and-effect language** over raw code dumps or dense engineering jargon.
   - Explain step-by-step what happens in the code right now, anchoring each step with clickable `[filename.ext](file:///.../filename.ext#Lxx-Lyy)` links.
   - Include a valid **Mermaid diagram** (`flowchart`, `sequenceDiagram`, or `stateDiagram-v2` with quoted special-character labels) on the Board illustrating the current "As-Is" execution or state flow.
3. **Propose 2–3 Concrete Solution Options with `(Recommended)` Engineering Guidance**:
   - Present **2–3 realistic ways** to resolve the problem or implement the change. For each option, clearly explain in plain language:
     - **How It Works**: Plain-English summary of the approach.
     - **Blast Radius (Files & Shared Front Doors Impacted)**: Specific files, `SCR-xxx` screens, shared modules (`GEMINI.md` / `log_core`), or schemas/rules affected.
     - **Trade-Offs & Regression Risk**: Pros, cons, and what existing behavior must be protected (`Low` / `Medium` / `High` regression risk).
   - **Engineering Stewardship (`(Recommended)` Badge)**:
     - Highlight **one option as `(Recommended)`** with a one-sentence plain-English *"Why"* whenever an option clearly wins on engineering best practices (per `plugins/flow-refactor-audit/rules/AGENTS.md`: reusing an existing Shared Front Door, using explicit state unions instead of extra booleans, protecting async concurrency/idempotency, or minimizing regression blast radius).
     - Stay **neutral** on purely product or UX trade-offs so the user decides the desired user experience.
4. **Present Findings & Launch Clickable Decision Cards**:
   - Do **not** repeat the entire Board verbatim in chat (unless read-only Plan Mode denied `write_file`), but **do** present a full plain-language explanation of the "As-Is" mechanics, Mermaid/Board context, option trade-offs & blast radius, and a concise mirrored summary of your questions in chat right above an `ask_question` call (1 Solution Option picker card + 1–3 focused decision questions, up to 4 cards total; drop to 1 card if a foundational choice gates everything downstream).

---

## Step 3: Interactive Discussion Loop & Seamless Follow-Up Tracing

Conduct a focused back-and-forth discussion using the **Interactive Clickable Questioning Protocol** (1–4 adaptive `ask_question` cards per turn, mirrored in chat) to refine and lock in the solution:

1. **Auto-Trace Follow-Up Local Code & External Technical Docs**:
   - Whenever a question arises during discussion (*"What else calls that method?"*, *"Does the backup restore or Wear OS companion touch this state?"*, *"Does the SDK support X?"*), **automatically run a targeted read-only code trace or `search_web` technical documentation lookup** right away.
   - Update `research-resolution-board.md` with the newly verified findings and `file:line` citations (or note the update inline in chat if read-only Plan Mode blocks `write_file`).
2. **Steward the 4-Point Foundation & Reuse Check**:
   - As the user converges on a preferred option, verify and fill in the **4-Point Foundation & Reuse Check** on the Board (matching the always-on `plugins/flow-research-resolve/rules/AGENTS.md` plan approval rule):
     1. *Shared Front Doors & UI Consistency* (`docs/PROJECT_MAP.md` / `GEMINI.md` Shared Capabilities Registry, central Theme/UI kit, shared packages like `log_core`)
     2. *Screen / Workflow States* (happy path, empty, loading/saving, error, explicit state unions)
     3. *Interruptions, Concurrency & Idempotency* (Back/dismiss mid-flow, double-tap/re-entrancy, offline/retry safety, background sync)
     4. *Evolution, Backward Compatibility & Security Sync* (clean refactoring vs. bolting on flags, DB/backup compatibility, `firestore-rules-author` delegation if Firestore rules change, `docs/PROJECT_MAP.md` / `GEMINI.md` updates, and legacy `DEBUG_SCREEN_ID_MAP.csv` only if present)
   - Use `is_multi_select: true` on `ask_question` cards whenever multiple edge cases, states, or behaviors apply together; fall back to plain text *only* for open-ended prompts with no sensible preset options.
3. **Proactive Readiness Check**:
   - As soon as the "As-Is" mechanics are clear and the user has selected (or converged on) a solution approach, include a clickable readiness card via `ask_question` offering **`Save resolution spec`** (Choice A), **`Generate implementation_plan.md`** (Choice B), or **`More to discuss`** (which emits a brief plain-chat prompt with no `ask_question` cards and zero edits, waits for the user's free-text reply, discusses freely, and returns cleanly when ready).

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
- Read [resolution-template.md](references/resolution-template.md) (Section 2) and the always-on `plugins/flow-research-resolve/rules/AGENTS.md` plan approval rule.
- Write `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`). If read-only Plan Mode denies `write_file`, perform the strict **Artifact-Only `exit_plan_mode` Hand-Off**: instruct the execution turn to **ONLY** write `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) AND immediately call `ask_question` (`"Do you approve this implementation plan?"` with neutral `["Approve", "More to discuss"]`, or plain-text fallback if unavailable) with zero workspace file edits or shell commands, and end the turn so it opens in the left-hand Artifacts column for review. Ensure `implementation_plan.md` contains:
  1. Brief **"As-Is" Root Cause / Architecture Context** (with key `file:line` citations from the Board)
  2. The **4-Point Foundation & Reuse Check**
  3. **Ordered File-by-File Implementation Steps** (sequenced `shared_core -> app` when multi-package, and delegating any `firestore.rules` changes to `firestore-rules-author`)
  4. **Verification & Regression Test Plan** (including characterization tests if refactoring fragile under-tested code, plus `docs/PROJECT_MAP.md` / `GEMINI.md` sync)
- **Immediately call `ask_question`**: `"Do you approve this implementation plan?"` with neutral 2 options `["Approve", "More to discuss"]` (no `(Recommended)` badge, plain-text fallback if `ask_question` is unavailable), and **STOP AND WAIT**. If `"More to discuss"` is selected, emit a brief plain-chat prompt (no cards, zero workspace edits or shell commands; re-enter Plan Mode if supported), wait for the user's free-text reply, discuss freely, and then update or keep the plan and re-present the approval gate, switch to Choice A (`docs/specs/<slug>-resolution.md`), or cancel. **NEVER** execute workspace edits until explicit `Approve` arrives in a subsequent turn (even after `/grill-me`).
- **Next Steps & Session Hygiene (`PLAN-REQ-08`)**: After execution & verification complete post-`Approve`, close with:
  - **Next Steps**: Run **`/flow-qa`** or **`/flow-spec-check`** Mode 2 if validating against a spec, or continue with **`/flow-plan`** for the next slice.
  - **Session Hygiene**: *Tip: stay in this warm chat for direct follow-up fixes in the same files, or `/compact keep verified changes and open decisions` / start a fresh chat for unrelated work.*
