---
name: my-research-resolve
description: >-
  Deep read-only code investigation and plain-language solution exploration
  workflow for existing codebases. Traces how a feature, bug, or workflow
  currently works in code ("As-Is" mechanics with Mermaid diagrams and verified
  file:line links), maintains a live Research & Resolution Board, compares 2-3
  concrete solution options (blast radius, shared Front-Door reuse, regression
  risk, and a recommended engineering option), and transitions cleanly into a
  workspace resolution spec (docs/specs/<slug>-resolution.md) or directly into
  an implementation_plan.md. Also triggered by /my-research-resolve.
---

# My Research & Resolve (`/my-research-resolve`)

Investigate how an existing feature, bug, or workflow actually works in code right now, explain the "As-Is" mechanics in plain language with visual flows and verified `file:line` citations, collaboratively evaluate concrete solution options, and transition cleanly to a workspace resolution spec or a direct `implementation_plan.md`.

---

## Hard Guardrail: 100% Read-Only During Research & Discussion

- **NEVER create, edit, or delete application source code, tests, scripts, database rules, or build/package configuration** during `/my-research-resolve` investigation and discussion turns (Steps 0–3).
- **Permitted file writes are strictly limited to**:
  1. The live **Research & Resolution Board** artifact (`<appDataDir>/brain/<conversation-id>/research-resolution-board.md`)
  2. Upon user sign-off in **Step 4**, either:
     - **Wrap-Up Choice A**: `<workspace>/docs/specs/<slug>-resolution.md`
     - **Wrap-Up Choice B**: `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (immediately followed by `ask_question` for user approval before any application code is touched)

---

## Step 0: Workspace Precondition & Fast-Path Registry Discovery

1. **Verify Active Codebase Workspace**:
   - Check `<user_information>` for an active project workspace folder.
   - If **no workspace is open** (or the workspace has no code to investigate): Stop immediately, explain that `/my-research-resolve` investigates existing project code (whereas `/my-discuss-design` handles greenfield app design), and ask the user to open the target project workspace first.
2. **Consult Fast-Path Lookup Tables & Multi-Package Roots First**:
   - Before running broad filesystem or grep searches, inspect the project's fast-lookup files if present:
     - `GEMINI.md` (**Screen ID Lookup Table** `SCR-xxx` / `W-SCR-xxx` and **Shared Capabilities Registry**)
     - `DEBUG_SCREEN_ID_MAP.csv`
     - `~/.gemini/config/rules/screen_id_navigation.md` (when working in `FitLog`, `BiteLog`, or `log_core`)
     - `docs/specs/` (existing requirements or resolution specs) and `docs/audit-history.md`
   - **Sibling Shared Package Awareness**: If the workspace imports a sibling shared package (such as `../log_core` in `FitLog`/`BiteLog` or a monorepo shared package), include the shared package in your read-only trace whenever execution or shared Front Doors cross package boundaries.
3. **Verify Target Clarity**:
   - **Default (Trace First)**: If the user's prompt identifies a screen (`SCR-xxx`), feature, symptom, file, or workflow well enough to locate in code, proceed immediately to **Step 1** without asking preliminary questions.
   - **Ambiguous Target Only**: Only if the prompt is too vague to know which subsystem or symptom to trace, ask **1–2 brief clarifying questions** first, then proceed to **Step 1**.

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
   - **Mode B — Bug / Unexpected Behavior**: Trace the exact symptom back through state transitions, async concurrency guards (`RequestGuard`, `AsyncSerialQueue`, `AbortController`, listeners), error handling, and data queries/writes to isolate the verified root cause.
   - **Mode C — Complex Workflow / Architectural Bottleneck**: Map the end-to-end data and state lifecycle across modules, pinpointing duplicated logic, layer-boundary leaks, or state-machine fragility.
3. **Record Exact Evidence**:
   - Capture verified `file:///...#Lxx-Lyy` line ranges for every key step in the chain. Never guess or paraphrase unverified file behavior.

---

## Step 2: Initialize the Live Research & Resolution Board & Present Findings

1. **Create the Live Board Artifact**:
   - Read [board-template.md](references/board-template.md) and write `<appDataDir>/brain/<conversation-id>/research-resolution-board.md` (`UserFacing: true`, `RequestFeedback: false`).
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
     - Highlight **one option as `(Recommended)`** with a one-sentence plain-English *"Why"* whenever an option clearly wins on engineering best practices (per `~/.gemini/config/rules/architecture_guardrails.md`: reusing an existing Shared Front Door, using explicit state unions instead of extra booleans, protecting async concurrency/idempotency, or minimizing regression blast radius).
     - Stay **neutral** on purely product or UX trade-offs so the user decides the desired user experience.
4. **Keep Chat Responses Concise**:
   - Do **not** paste the entire Board into chat. Give a clear, digestible summary of how the code works today, summarize the 2–3 options (highlighting the recommended one), and ask **2–4 focused questions** to guide the decision.

---

## Step 3: Interactive Discussion Loop & Seamless Follow-Up Tracing

Conduct a focused back-and-forth discussion (~2–4 questions per turn) to refine and lock in the solution:

1. **Auto-Trace Follow-Up Local Code & External Technical Docs**:
   - Whenever a question arises during discussion (*"What else calls that method?"*, *"Does the backup restore or Wear OS companion touch this state?"*, *"Does the SDK support X?"*), **automatically run a targeted read-only code trace or `search_web` technical documentation lookup** right away.
   - Update `research-resolution-board.md` with the newly verified findings and `file:line` citations.
2. **Steward the 4-Point Foundation & Reuse Check**:
   - As the user converges on a preferred option, verify and fill in the **4-Point Foundation & Reuse Check** on the Board (matching `~/.gemini/config/rules/implementation_protocol.md`):
     1. *Shared Front Doors & UI Consistency* (`GEMINI.md` Shared Capabilities Registry, central Theme/UI kit, shared packages like `log_core`)
     2. *Screen / Workflow States* (happy path, empty, loading/saving, error, explicit state unions)
     3. *Interruptions, Concurrency & Idempotency* (Back/dismiss mid-flow, double-tap/re-entrancy, offline/retry safety, background sync)
     4. *Evolution, Backward Compatibility & Security Sync* (clean refactoring vs. bolting on flags, DB/backup compatibility, `firestore-rules-author` delegation if Firestore rules change, `GEMINI.md` / `DEBUG_SCREEN_ID_MAP.csv` updates)
3. **Proactive Readiness Check**:
   - As soon as the "As-Is" mechanics are clear and the user has selected (or converged on) a solution approach, proactively ask if they are ready to wrap up and offer the two wrap-up outputs in **Step 4**.

---

## Step 4: Dual Wrap-Up Hand-Off (Workspace Resolution Spec vs. Direct `implementation_plan.md`)

When the user confirms the chosen solution, offer (or execute, if the user already specified) their choice of wrap-up deliverable:

### Choice A: Save a Workspace Resolution Specification (`docs/specs/<slug>-resolution.md`)
- Best when the user wants a permanent, version-controlled technical resolution record in the repository or plans to run `/plan` in a separate session.
- Read [resolution-template.md](references/resolution-template.md) and write `<workspace>/docs/specs/<slug>-resolution.md` (creating `docs/specs/` if needed).
- Preserve all verified "As-Is" `file:line` citations, the Mermaid flow diagram, the locked solution design, exact file touchpoints, the 4-point Foundation & Reuse Check, verification cases, and any remaining open questions.
- Provide a clickable link to `docs/specs/<slug>-resolution.md` and note that `/plan` can now be run against it at any time.

### Choice B: Generate `implementation_plan.md` Directly (Ready to Build Now)
- Best when the user wants to move immediately into implementation in the current session.
- Read [resolution-template.md](references/resolution-template.md) (Section 2) and `~/.gemini/config/rules/implementation_protocol.md`.
- Write `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) containing:
  1. Brief **"As-Is" Root Cause / Architecture Context** (with key `file:line` citations from the Board)
  2. The **4-Point Foundation & Reuse Check**
  3. **Ordered File-by-File Implementation Steps** (sequenced `shared_core -> app` when multi-package, and delegating any `firestore.rules` changes to `firestore-rules-author`)
  4. **Verification & Regression Test Plan** (including characterization tests if refactoring fragile under-tested code, plus `GEMINI.md` / `DEBUG_SCREEN_ID_MAP.csv` sync)
- **Immediately call `ask_question`**: `"Do you approve this implementation plan?"` with `"Approve"` and `"Request changes"`, and **STOP AND WAIT** for explicit user approval before modifying any workspace code.
