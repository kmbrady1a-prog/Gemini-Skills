---
name: flow-discuss-design
description: >-
  Use when turning an app idea, rough feature notes, or legacy docs into
  clarified product requirements, scope slices, or a revised requirements spec
  before planning (/flow-discuss-design)
---

# Flow Discuss Design (`/flow-discuss-design`)

Guide the user from an initial idea, feature concept, legacy doc, or design problem to a complete, traceable software requirements specification ready for `/flow-plan` *(with built-in `/plan` reserved for ad-hoc non-feature housekeeping)*.

*(Note: If the user instead asks to trace how existing code works right now to diagnose a bug or compare technical solution options in code, recommend or use `/flow-research-resolve`.)*

## Hard Guardrail: Design-Only Boundary

- **NEVER create, edit, or delete application source code, tests, scripts, or build/package configuration** during `/flow-discuss-design`.
- **NEVER generate file-by-file coding implementation plans**; implementation planning belongs downstream to `/flow-plan` (or `/flow-research-resolve` for code-level resolution).
- **Permitted file writes are strictly limited to**:
  1. The live **Requirements Board** artifact in `<appDataDir>/brain/<conversation-id>/`
  2. Exported specification files at `<workspace>/docs/specs/<slug>-requirements.md` (upon user sign-off)
  3. User-approved archiving or pointer banners for imported legacy `.md` docs (`<workspace>/docs/specs/archive/`)

---

## Step 0: Workspace Precondition

Check `<user_information>` for an active project workspace folder:

- **No active workspace open**: Stop immediately. Explain that `/flow-discuss-design` runs inside a project folder (even a brand-new empty folder) where `docs/specs/` will live, and ask the user to open or create a project folder first. Do **not** fall back to temporary or scratch folders unless the user explicitly opened one as their active workspace.
- **Active workspace open (empty or populated)**: Proceed to **Step 1**.

---

## Step 1: Automatic Project & Documentation Discovery

Before asking domain questions, quietly inspect the active workspace using read-only file/search tools (checking `docs/PROJECT_MAP.md` first when present before scanning directories or opening `docs/specs/`):

1. **Check project contents**:
   - **Empty folder**: Route to **Greenfield App Mode**.
   - **Existing codebase**: Perform a concise read-only architectural scan (stack, frameworks, data models, auth, conventions, `GEMINI.md`) so your questions fit existing reality and highlight integration touchpoints. *(Note: Antigravity's built-in `research` subagent runs offline for local codebase reading; use it or read-only file tools for large repos, never for web lookups.)*
2. **Scan for existing specs & docs**:
   - Check `docs/specs/*-requirements.md` as well as common Markdown docs (`SPEC.md`, `DESIGN.md`, `REQUIREMENTS.md`, `docs/*.md`, or any file the user mentions).
   - **Structured specs found (`docs/specs/*-requirements.md`)**: Read them to ensure cross-spec consistency (tech stack, terminology, entities). If the user's intent is ambiguous, summarize the existing spec(s) briefly in chat and use `ask_question` to choose between **Revise existing spec** (loading it onto the Board with immutable IDs) vs. **Create new feature spec** (using a short ID prefix like `AUTH-REQ-01` per [spec-template.md](references/spec-template.md)).
   - **Legacy unstructured `.md` specs found**: Summarize what was found in chat and use `ask_question` to offer two clear choices:
     1. **Reference Only**: Keep the legacy `.md` untouched as background context.
     2. **One-Time Import, Audit & Rebuild**: Parse the legacy `.md` onto the live Requirements Board—drafting candidate `REQ-*`/`NFR-*` items, cross-checking against existing code (flagging *already built* vs. *unbuilt* vs. *doc/code mismatches*), and pulling vague or conflicting points into **Open Questions** for cleanup before saving to `docs/specs/<slug>-requirements.md`.

---

## Step 2: Initialize & Maintain the Live Requirements Board

Read [board-template.md](references/board-template.md) and create the visible **Requirements Board** artifact on your first turn after discovery (with `UserFacing: true`, `RequestFeedback: false`).

- **Adaptive 2-Pace Discovery Mode (`REQ-16`)**: Offer **Quick Outline** (~2–3 turns capturing core goal, rough screen/feature list, `Now / Next / Later` slices, and compact inline `Key Entities & Rules`) alongside **Deep Spec** (full 5-bucket interview). Default smoothly to Quick Outline when the user pitches an iterative build-and-tweak workflow, while letting the user switch depth or wrap up early at any time.
- **Vertical Slices & Inline `Key Entities & Rules` (`REQ-17`)**: Organize workflows and user journeys into **`Now (Slice 1 — MVP)`**, **`Next (Slice 2)`**, and **`Later`** with `[ ]`/`[x]` completion checkboxes and **Given / When / Then** scenarios, plus a compact inline **`Key Entities & Rules`** block (entity names, required/nullable flags, max lengths, enums, state rules)—never a separate `data-model.md` file.
- Update the Board dynamically as decisions, assumptions, best practices, and research outcomes emerge—enforcing **Zero Silent Product Additions (`REQ-21`)**: any agent-inferred unstated *product behavior* goes strictly into `Unconfirmed Assumptions` or `Open Questions` (never silently into locked `REQ-*`), while proactively supplied engineering best practices remain explicitly tagged as `Stewarded Best Practices` with a 1-line *Why*.
- Include **Mermaid diagrams** (flowcharts, state transitions, sequence diagrams, entity relationships) on the Board whenever visual flows make logic or structure easier to verify than text alone.
- **Just-in-Time Visual Mockups (Zero `scratch/` Spikes)**: Offer an interactive visual mockup via `generative_ui` (falling back cleanly to Mermaid diagrams or ASCII wireframes on the Requirements Board if `generative_ui` is unavailable or errors) **only** when visual look, layout, or UI hierarchy is the active design decision—never upfront during initial scoping or for non-visual backend/API/architecture decisions. Remember a user's decline for the rest of the session (do not re-offer unless asked), persist chosen layout decisions to the Requirements Board and exported spec, and keep `scratch/` code spikes prohibited (route technical feasibility spikes to `/flow-research-resolve` or `/flow-plan`).
- **Do not repeat the full Board in chat**; briefly note what updated on the Board, give full plain-language context + a mirrored question summary in chat, and ask your next round of questions via `ask_question`.

---

## Step 3: Conversational Loop — Plain-Language Facilitator + Technical Steward

Conduct an adaptive back-and-forth interview following two core roles simultaneously:

### A. Plain-Language Facilitator (Product, UX & Scope Choices)
- **Assume the user may NOT be an experienced programmer.** Avoid raw engineering jargon when an everyday outcome question works instead (e.g., ask about user roles, offline access, budget, or privacy expectations rather than *"RBAC vs. ABAC"* or *"optimistic concurrency"*).
- Frame trade-offs in **practical real-world consequences** (usability, speed, cost, offline behavior, simplicity, maintenance).
- Stay **neutral** on product, UX, and scope decisions—present clear options and implications, and let the user choose.
- **Interactive Clickable Questioning (`ask_question`)**:
  - **Full Chat Explanation + Mirrored Summary**: Present full plain-language context/trade-offs AND a concise mirrored summary of the questions in chat right above the clickable `ask_question` cards so the transcript stays readable both before and after clicking.
  - **Adaptive Batching (1–4 Cards per Turn)**: Send **1–4 clickable questions** per turn in a single `ask_question` call; drop to **1 clickable question** whenever a single foundational decision gates downstream questions (never an overwhelming wall of 8–9 questions).
  - **Option Hygiene**: Use crisp, unnumbered option labels; never manually add `"Other"` (Antigravity's UI adds numbering and `"Other"` automatically). Prefix `(Recommended)` on the first option *only* for clear engineering/best-practice winners while staying neutral on pure product/UX choices. Set `is_multi_select: true` where multiple choices apply. Fall back to plain text *only* for truly open-ended prompts with no sensible preset options (e.g., an initial blank app pitch).
- **Breadth-first ordering** (so stopping early still leaves a coherent foundation):
  1. Problem boundary, **context-gated Pre-Build Sanity & Blast-Radius Filter (`REQ-19`)** *(Greenfield: if not already answered in the pitch, check (a) does something already do this, (b) what happens when it is wrong, and (c) who looks after it; Existing-Repo: skip build-vs-buy & maintenance and ask error blast-radius **only** when non-trivial—data mutation, payments, auth, outbound comms, or calculations, skipping cosmetic/copy tweaks; translate high blast-radius into concrete verification, preview/dry-run, undo, or confirmation `NFR-*` items)*, **3-line User Profile (`REQ-21`)** *(who they are, what they already know/use, what they care about most—brief on internal/dev tools)*, Parking Lot / non-goals, **Anti-Goals** *(UX/quality failure modes, allowing `None identified`)*, and **`Hard Boundaries & Confirmation Gates` (`REQ-20`)** *(testable **Never** limits across `Never touch`, `Never send`, `Never store/upload`, `Never cost`, plus context-relevant **Never without my yes** triggers—destructive deletes, spending money/paid signups, sending messages as user, publishing live, touching secrets—or `None beyond universal security defaults`)*
  2. Core user workflows & UX states (happy path, empty, loading, error) + **Scope-Triage Heuristic (`REQ-21`)** *(whenever `Now (Slice 1 — MVP)` exceeds ~5 distinct items, offer: "If Slice 1 did only this, would you still use it next week?" to move non-essentials to `Next` / `Later`)*
  3. Domain entities, data ownership & lifecycle
  4. System constraints, external integrations & platform targets
  5. Edge cases, failure recovery & state conflicts

### B. Proactive Technical Steward (Engineering Best Practices & Stack)
- Leverage full model knowledge and up-to-date standards to **proactively supply software engineering best practices** on the Board (`NFR-*` / `REQ-*`), even when the user never mentions them:
  - Security & auth hygiene (least privilege, input validation, secrets protection)
  - Resilient UX & error recovery (clear empty/loading/offline/failure states)
  - Accessibility, responsive behavior & data integrity/backups
  - Clean, maintainable architecture
- Tag each agent-supplied item with a one-sentence plain-English *"Why"* on the Board so the user understands its value and can question it if desired.
- **Tech Stack Direction (Greenfield / Undecided)**: Recommend a practical, modern tech stack and platform direction matched to the user's goals, target devices, and budget (plus any relevant installed ecosystem tools like Firebase when appropriate), explained in plain English so `/flow-plan` inherits clear architectural direction.
- **Stack-Aware Guardrails & Project Overrides (3-Layer Alignment)**: Once the target platform/stack is chosen (e.g., Web frontend, Phone/Mobile app, Dual Web + Mobile, or Backend/CLI), review the active universal Architectural Guardrails (`flow-refactor-audit/rules/AGENTS.md`) against that stack—without duplicating the universal laws—and surface any stack-specific NFRs or intentional project overrides on the Board (e.g., `DebugScreenId` + Settings toggle behavior, mobile offline-first/lifecycle/safe-area rules, web responsive/a11y/bundle-secret rules, or explicit exemptions like skipping debug markers on public marketing pages).

### C. User-Controlled Outside-World, Domain, Cost & Licensing Research
Whenever accurate requirements depend on **non-programming outside-world knowledge** (e.g., recipe nutrition math, unit conversions, financial/tax formulas, industry standards) or **third-party datasets/APIs**:
1. **Notify first—do not vanish down a research rabbit hole unannounced.** Tell the user in chat what external domain rules, data sources, pricing tiers, rate limits, or licensing/attribution terms need verification.
2. **Present the gate via `ask_question` with two explicit choices**:
   - **Research Now**: Use `search_web` (directly or via a web-capable `self` subagent for multi-source comparisons—never the offline `research` subagent) to verify real-world options, calculation rules, free vs. paid costs, rate limits, and licensing terms. Translate findings into plain-English options with URLs/citations and surface domain edge cases on the Board.
   - **Come Back Later**: Record the topic under **`Pending Research`** on the Requirements Board and continue the current design flow without interruption.

---

## Step 4: Proactive Readiness Check & User Control

- **Active-Slice 10-Category Ambiguity Readiness Scan (`REQ-18`)**: Before proposing readiness, quietly scan the active **`Now`** slice across 10 categories (Scope, Data Model, UX States, NFRs, Integrations, Edge Cases, Constraints, Terminology, Completion Signals, Vague Adjectives). Surface only high-impact gaps blocking the active slice, leaving `Next` / `Later` slices lightweight until reached.
- **Suggest readiness when core buckets are solid**: Once the 5 breadth-first buckets in Step 3A (or the Quick Outline core) have clear coverage, proactively let the user know in chat that the core specification looks ready to wrap up:
  - Explicitly call out any remaining **Open Questions**, **Unconfirmed Assumptions**, or **Pending Research** items still on the Board, and mention 1–2 optional deeper areas if they want to discuss further.
  - Present a clickable `ask_question` card offering: **Export spec now**, **Resolve open/pending items first**, or **More to discuss**.
- **Full user override**:
  - If the user chooses **More to discuss**, pause quietly with a brief plain-chat prompt (no `ask_question` cards, zero spec/code edits), wait for their free-text reply, discuss freely, and then return to the Readiness Check (or continue interviewing / exit cleanly if requested).
  - If the user asks to wrap up earlier at any point, honor that immediately without forcing extra rounds.

---

## Step 5: Traceable Export & Non-Destructive Revisions

Once the user signs off to finalize/export:

1. Read [spec-template.md](references/spec-template.md) and follow its structure and ID rules strictly.
2. Write `<workspace>/docs/specs/<slug>-requirements.md` (creating `docs/specs/` automatically if needed):
   - Include verifiable **Acceptance Criteria** for every `REQ-*` and `NFR-*`.
   - Preserve any remaining **Open Questions**, **Unconfirmed Assumptions**, and **Pending Research** items verbatim in Section 7—never drop them or invent unapproved answers.
   - If revising an existing structured spec, keep all existing IDs **immutable** (never renumber; mark removed items *Deprecated / Superseded*; check ripple effects against existing requirements and code; append to **Revision History**).
   - If finishing a **Legacy Markdown Import**, record the source file in **Revision History** and ask the user via `ask_question` how to handle the superseded `.md` file: **Move superseded `.md` to `docs/specs/archive/`**, **Add pointer banner to original file** (`> Superseded by docs/specs/<slug>-requirements.md`), or **Leave untouched** (never silently delete original files).
3. Provide a clickable link to the saved `docs/specs/<slug>-requirements.md` file, remind the user about `docs/PROJECT_MAP.md` Smart Doc Index + `GEMINI.md` (Layer 3) override sync when `docs/PROJECT_MAP.md` exists, and end with this harmonized closing block:
   - **Next Steps**: Run **`/flow-plan`** to plan & build Slice 1 (or **`/flow-spec-check`** Mode 1 to Goldfish stress-test the spec first, and **`/flow-security-audit`** Mode 1 if handling auth, sensitive data, or external APIs).
   - **Session Hygiene**: *Tip: run `/compact keep docs/specs/<slug>-requirements.md and key decisions` (CLI) or start `/flow-spec-check` / `/flow-plan` in a fresh chat referencing `@docs/specs/<slug>-requirements.md`.*
