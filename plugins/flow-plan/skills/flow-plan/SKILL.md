---
name: flow-plan
description: >-
  Use when planning and building a vertical feature slice, bootstrapping a
  brand-new repository from a spec, or executing an iterative feature update
  cycle (/flow-plan)
---

# Flow Plan (`/flow-plan`)

Default iterative **"Plan & Build a Cycle"** workflow covering Slice #0 foundations, new vertical screen slices, and updates to existing features. *(Built-in `/plan` stays reserved for ad-hoc non-feature housekeeping; this plugin ships zero always-on rules and relies on existing global rules.)*

## Hard Guardrails (Non-Negotiable)

1. **Strict Read-Only Before Explicit `Approve` (`PLAN-NFR-02`)**: NEVER create, modify, or delete workspace source, config, tests, or `docs/specs/` files—or run mutating commands—before explicit `Approve` arrives in a subsequent turn (only `<appDataDir>/brain/<conversation-id>/implementation_plan.md` may be written). Post-build micro-tweaks in Step 4 operate under the cycle's existing `Approve` strictly within the `<= 2` cumulative touched-files / non-Front-Door / non-structural boundary.
2. **Hard Floors (Zero Shortcut Exemptions)**: Execution Floor Guard (`flow-spec-check/rules/AGENTS.md`) and Law 4 Security (`flow-refactor-audit/rules/AGENTS.md`) may **never** be bent via an *Intentional Prototype Shortcut*.
3. **Firestore Rules Delegation**: Pre-flight `firestore-rules-author` availability in Step 2 whenever `firestore.rules` is in scope, and strictly delegate all `firestore.rules` edits in Step 3 (never edit directly).

---

## Step 1: 1-Hop Orientation, Disambiguation & Slice #0 Check

0. **Workspace Precondition**: Verify an active workspace exists in `<user_information>`; if none is open, stop and ask the user to open a project workspace folder first.
1. **Consult Registries, Map Pre-Flight & Active Specs First**:
   - Check `docs/PROJECT_MAP.md` (when present) and `GEMINI.md` before broad directory scans. If `docs/PROJECT_MAP.md` exists, discover and run the repo's map-freshness check (`package.json`/`pyproject.toml`/CI) or run a fast case-exact path check on in-scope mapped entries before orienting; if drift/ghosts are found, pause planning and reconcile stale paths or confirm via `ask_question` before drafting. If `docs/PROJECT_MAP.md` is absent, continue from prompt/spec and offer `/flow-project-map` in `Next Steps`.
   - Load the active `docs/specs/*-requirements.md` and/or `docs/specs/*-resolution.md` matching the prompt.
2. **Multi-Spec & Bare-Invocation Disambiguation**:
   - Match candidate specs via `docs/PROJECT_MAP.md`'s Smart Doc Index first. If multiple specs plausibly match and none was named, ask via `ask_question` which spec governs before drafting.
   - On a bare `/flow-plan` invocation: if a single living spec has an unchecked `[ ]` slice, propose that next unchecked slice; if zero specs exist, multiple specs exist, or all slices are `[x]`, ask what to build or update.
3. **Zero-Spec Graceful Continuation**: If no matching `docs/specs/` file exists, proceed smoothly from `docs/PROJECT_MAP.md` (if present) + the user's prompt, and offer **Quick Outline** capture at Step 4 close-out.
4. **Bundled Slice #0 Phase 0 (Self-Contained & Idempotent)**:
   - Triggers **only** on brand-new repositories with no existing production feature screens/modules (empty or initial scaffold—**never** auto-triggers on populated brownfield repos missing `docs/PROJECT_MAP.md` or UI overlays).
   - Read [plan-template.md](references/plan-template.md) (Section 1: self-contained essential Slice #0 checklist—no cross-plugin path dependency), inspect items individually so retries after interrupted/offline runs bundle **only** missing items as **Phase 0** inside Cycle 1, and recommend capping bundled Cycle 1 feature scope to **1 anchor screen** (deferring screens 2–3 to Cycle 2).

---

## Step 2: `implementation_plan.md`, Pre-Code Alignment & Approval Gate

1. **Draft `implementation_plan.md`**: Read [plan-template.md](references/plan-template.md) (Section 2) and write `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) containing:
   - **Mini Spec-to-Plan Alignment Check**: Map active-slice `REQ-*`/`NFR-*` (or prompt goals) to ordered steps. When the spec includes `Key Entities & Rules`, propagate field names, types, required/nullable flags, max lengths, enums, and state rules directly into affected steps (degrading gracefully on older specs lacking that section). When the governing spec includes `Hard Boundaries & Confirmation Gates`, include a 1-line **`Boundaries Preserved`** check confirming no `Never` limit or `Never without my yes` trigger is violated (degrading gracefully / omitted on older specs). Flag any contradiction between the user prompt / `*-resolution.md` and `Key Entities & Rules` for user confirmation, and flag any unrequested scope additions.
   - **Inline Boundary Contract *(Conditional)***: Include **only** when adding or modifying an external/public API, shared-library/package interface, or stateful webhook/payment/sync contract (skip routine internal UI-to-backend CRUD), defining inputs, outputs, error cases, and idempotency/retry/ordering/versioning.
   - **4-Point Foundation & Reuse Check**: Cover Front Doors & UI reuse, explicit state unions, concurrency/interruption safety, and evolution/security sync—plus an optional 1-line **Intentional Prototype Shortcut** (`Rule bent | Why needed now | Cleanup trigger`; never Floor Guard or Law 4 Security).
   - **Review Focus (`## Review Focus`)**: List `1–5` domain or input-data edge cases (or `None — <reason>` for trivial slices), explicitly distinct from the 4-Point Foundation Check, each mapped to a concrete step, test, or manual check—plus a 1-line **`Riskiest Step & Early Signal`** naming the single step most likely to go wrong and the concrete early check/signal that catches it (or `None — <reason>` for trivial slices).
   - **Ordered Thin-Slice File Changes, Pre-Flight & Sizing**: Sequence by dependency (`shared_core -> app/UI`); run **Step 2 `firestore.rules` pre-flight** (block or split rules work before approval if `firestore-rules-author` is unavailable); apply a soft cycle-size guardrail recommending a split or mid-cycle checkpoint if exceeding `~10–15` production files or bundling Phase 0 with `> 1` anchor screen.
2. **Mandatory Neutral Approval Gate (`plugins/flow-research-resolve/rules/AGENTS.md`)**:
   - Immediately call `ask_question` (`"Do you approve this implementation plan?"`, neutral `["Approve", "More to discuss"]`, or plain-text fallback if unavailable).
   - If read-only Plan Mode blocks `write_file`, use an **Artifact-Only `exit_plan_mode`** hand-off to ONLY write `implementation_plan.md` + present the approval gate (or an inline-chat fallback if both fail).
   - On `More to discuss`, enter a quiet free-text pause (no cards, zero edits/commands) supporting plan revision or a clean cancel exit (confirming zero workspace files were modified on initial Step 2 entry, or reporting prior dirty files + zero *new* edits if re-entered from Step 3/4).

---

## Step 3: Thin-Slice Execution, Phase 0 Checkpoint & Exit Recovery

1. **Wait for Explicit `Approve`**: Begin workspace edits **only** after explicit `Approve` in a subsequent turn.
2. **Phase 0 Green Checkpoint**: Whenever Phase 0 is bundled, verify strict linter/analyzer (`0` warnings baseline) + mechanical Front-Door boundary check (`N/A` if no supported linter/runner) + map freshness check + 1 passing smoke test green **before** writing Slice 1 feature files.
3. **Thin-Slice Build, Prove-It & Security Delegation**:
   - Execute in thin vertical increments under `flow-spec-check/rules/AGENTS.md`: **Execution Floor Guard** (zero unapproved suppressions, skipped tests, weakened assertions, empty `catch` blocks, or `TODO` stubs), **Prove-It** (reproduce testable bugs with a failing test before fixing), and **Stop-the-Line** on red checks.
   - Delegate all `firestore.rules` creation/edits to `firestore-rules-author`; if runtime delegation fails or becomes unavailable, halt dependent edits, keep the slice `[ ]` unchecked, and output exact manual handoff steps.
   - Cite exact observed command output for builds, linters/analyzers, and tests.
   - Update step checkboxes inside `implementation_plan.md` post-`Approve` (`[ ]` pending, `[/]` in-progress/failing with 1-line note, `[x]` verified reverting to `[/]` on regression, `[~]` descoped) strictly after observed verification or failure output.
4. **Explicit Non-Happy-Path Exits**:
   - **Unresolvable Red Check**: Halt edits, report exact failing output and modified files, skip Step 4 sync, and offer `/flow-debug`, plan revision (Step 2), or clean halt.
   - **Plan-Invalidating Discovery**: Pause edits immediately and loop back to Step 2 with a revised `implementation_plan.md` + Approval Gate before continuing.
   - **Mid-Build User Cancellation**: Stop immediately, summarize dirty vs. untouched files, and skip `docs/PROJECT_MAP.md` and living-spec sync.

---

## Step 4: Cycle Close-Out, Tiered Warm Tweaks & Honest Spec Sync

1. **Conditional `docs/PROJECT_MAP.md` Sync & Check**: When `docs/PROJECT_MAP.md` exists, sync structural changes (and `GEMINI.md` only if workspace Golden Rules changed; update boundary allowlists when registering a new Front Door, and segment into `docs/maps/<domain>.md` `<= 200` lines each if `PROJECT_MAP.md` exceeds `200` lines) under the 4 guardrails (structural only, 1-line rows, current truth only, case-exact disk paths & `GEMINI.md <= ~120` / `PROJECT_MAP.md <= ~200` lines), then re-run the repo's map-freshness check when present. If absent, skip map sync and offer `/flow-project-map` in `Next Steps`.
2. **Shipped vs. Outline / Entities Summary**: Present a concise summary highlighting live deviations, partial-slice status, and any active **Intentional Prototype Shortcuts**.
3. **1-Click Cycle Close-Out Gate**: Call `ask_question` (or plain-text fallback) with:
   1. `Update living spec & check off verified slice` *(dynamically adjusted: on partial-slice delivery -> `Update living spec notes (leave slice [ ] unchecked)`; on `*-resolution.md`-only cycles -> `Update resolution spec notes`; on zero-spec cycles -> `Capture Quick Outline (docs/specs/<slug>-requirements.md)` drafted via `/flow-discuss-design` template in [plan-template.md](references/plan-template.md), then immediately register the new Quick Outline in `docs/PROJECT_MAP.md`'s Smart Doc Index if present)*
   2. `Keep tweaking first`
   3. `Skip spec update for now`
   4. `Run /flow-spec-check Mode 2` *(omit Option 4—or swap to `Run /flow-spec-check Mode 3` Doubt Diff—when no `docs/specs/*-requirements.md` exists)*
4. **Tiered Warm Live-Tweak Loop (`Keep tweaking first`)**:
   - **Micro-tweaks** (`<= 2` **cumulative** distinct already-touched, **non-Front-Door** slice files across sequential tweak turns, zero schema/entity/boundary-contract/security changes): permitted under the cycle's existing `Approve`; must re-run targeted verification before close-out (if a micro-tweak hits an unresolvable red check or mid-tweak cancel, apply Step 3.4's halt/reporting exits cleanly). While tweaking, append a 1-line text reminder instead of nagging `ask_question` cards every turn; when the user signals completion (`"looks good"`, `"done"`, `"wrap up"`, or moving on), re-run refreshed `PROJECT_MAP.md` sync + `Shipped vs. Outline` summary + 1-click Close-Out card.
   - **Structural/logic tweaks** (any **Shared Front-Door Module**, new screens/entities, boundary contract edits, `firestore.rules`, or `> 2` cumulative files): escalate back to Step 2 (`implementation_plan.md` + Approval Gate).
5. **Verification-Backed `[x]` & Immutable-ID Spec Sync (`PLAN-REQ-06`)**:
   - Treat `[x]` checkboxes strictly as unverified claims. Require directly observed CLI build/lint/test output for all automatable criteria before checking `[x]`. For non-automatable visual/device UI criteria (e.g., physical rendering, gestures, live OAuth), permit `[x]` **only** after explicit user confirmation + inline annotation `(automated checks + user visual confirmation)`; otherwise leave `[ ]` unchecked with verified automated sub-items noted.
   - **Partial-Slice, Resolution & Legacy Specs**: On partial delivery, sync `docs/PROJECT_MAP.md` for verified files and update spec notes while leaving `[ ]` unchecked with remaining criteria listed. On `*-resolution.md` runs, update `RES-*` notes and Revision History cleanly. On older specs lacking `[ ]` slice checkboxes, update `REQ-*`/`NFR-*` notes and Revision History without inventing unsolicited checkboxes.
   - **Immutable Traceability (Heading-Based Lookup)**: Never renumber existing `REQ-*`/`NFR-*`/`RES-*` IDs; assign next unused sequential IDs to additions; strike through removed items with *Deprecated / Superseded*; locate the target spec's *Open Questions / Unconfirmed Assumptions / Pending Research* (or *Preserved Open Questions / Deferred Items*) and *Revision History* sections **by heading regardless of section number** (appending the heading cleanly if absent on legacy specs), preserving open items verbatim, persisting any still-open **Intentional Prototype Shortcut** cleanup triggers there, and appending a dated Revision History row.
6. **Next Steps & Session Hygiene (`PLAN-REQ-08`)**: After close-out resolves (sync, skip, or Mode 2/3 handoff), end with a concise 2–3 line block:
   - **Next Steps**: Logical follow-up (`/flow-plan` next slice, `/flow-qa`, `/flow-refactor-audit` Mode 1 Lock-In, or `/flow-project-map` if unmapped).
   - **Session Hygiene**: *Tip: stay in this warm chat for direct follow-up tweaks in the same files, or run `/compact keep shipped files, decisions, and open shortcuts` / start a fresh chat (referencing `@<active-spec-or-resolution-path>` when a spec/resolution exists).*
