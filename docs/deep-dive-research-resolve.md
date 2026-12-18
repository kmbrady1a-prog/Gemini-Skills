# Technical Deep Dive (Part 6): `/flow-research-resolve` — Read-Only Root-Cause Investigation & Safe Experiments

> **Audience & Scope**: Written for engineers, vibe coders, and reviewers using `flow-research-resolve` (`v0.4.1`) in `WorkFlow-Skills`. Rather than duplicating `plugins/flow-research-resolve/README.md`, this deep dive dissects the plugin's two halves: (1) the always-on global **Plan Approval Gate** (`plugins/flow-research-resolve/rules/AGENTS.md`) loaded in every workspace, and (2) the 100% read-only Trace-First investigation, 2–3 option arbitration, and reversible **Choice C** experiment workflow inside `/flow-research-resolve`.

---

## Executive Thesis: Separate Causal Diagnosis From Mutation

Most AI coding breakdowns happen before a patch is even written: the agent guesses which callers exist, misreads legacy state flags, and immediately edits files across multiple modules before the developer agrees on what is actually broken. `/flow-research-resolve` splits **understanding** from **implementation** across three architectural guarantees:

1. **Always-On Plan Gate Across Every Workspace (`rules/AGENTS.md`)**: `plugins/flow-research-resolve/rules/AGENTS.md` (`15` lines, zero YAML frontmatter) is one of the suite's `4` always-on global rules. It blocks non-trivial workspace edits and mutating commands behind `implementation_plan.md` + a mandatory `4`-Point Foundation & Reuse Check + a neutral `Approve` / `More to discuss` gate—while carving out a strict `Small & Safe` fast-path (`<= 2` files, no risk zone, no Shared Front Door, no data/logic/state change).
2. **100% Read-Only Trace-First Grounding (`NFR-01`, `REQ-02`)**: During Steps `0–3`, `/flow-research-resolve` cannot create, edit, or delete application source code, tests, scripts, DB rules, or build configs. It routes 1-hop via `docs/PROJECT_MAP.md` (`REQ-05`), traces **Entry Point -> State & Coordination -> Domain & Service Layer -> Data & External Boundary**, verifies SDK versions from package manifests + `search_web`, and anchors every `"As-Is"` claim to verified `file:///...#Lxx-Lyy` links and a quoted-label Mermaid flow.
3. **Triple Wrap-Up & Zero-Branch Off-Index Experiments (`REQ-04`, Choice C)**: When options converge, developers choose between exporting a durable `docs/specs/<slug>-resolution.md` spec (**Choice A**), generating `implementation_plan.md` directly (**Choice B**), or probing an ambiguous hypothesis via **`Try it safely first`** (**Choice C**)—which snapshots `refs/flow/experiment/<id>` off-index, caps spikes at `<= 3` in-place attempts, records empirical findings, and atomically reverts all experiment-touched paths via `reliability-loop.md` § Revert without ever merging rough spike code.

---

## Suite Positioning & Investigation Pipeline

`/flow-research-resolve` sits between product ideation and code execution:
- **Greenfield product design** with zero existing target code routes to **`/flow-discuss-design`** (`REQ-*`/`NFR-*` discovery).
- **Localized `<= 2` production-file errors**, stack traces, build/lint failures, or failing tests route directly to **`/flow-debug`** for Anchor-First fast triage (`SKILL.md` line `13`).
- **Periodic 17-lens architectural/concurrency/security sweeps** across modules belong to **`/flow-refactor-audit`**.
- **Existing-code changes, multi-file bugs, and workflow bottlenecks** enter `/flow-research-resolve` and hand off cleanly to **`/flow-plan`** (or built-in `/plan` as fallback).

```mermaid
flowchart TD
    S0["Step 0: Check workspace + docs/PROJECT_MAP.md + GEMINI.md + ../shared"] --> Clarify{"Target clear?"}
    Clarify -- "Too vague" --> Ask0["1-2 clickable ask_question cards"] --> S1
    Clarify -- "Clear (Default)" --> S1["Step 1: Read-Only Trace (Modes A/B/C) + Manifest/SDK search_web"]
    S1 --> S2["Step 2: Write research-resolution-board.md + 2-3 Options + 1-4 Cards"]
    S2 --> S3["Step 3: Auto-Trace Follow-Ups + 4-Point Check + Readiness Card"]
    S3 -- "Choice A" --> OutA["Write docs/specs/<slug>-resolution.md -> /flow-plan"]
    S3 -- "Choice B" --> OutB["Write implementation_plan.md -> Approve / More to discuss Gate"]
    S3 -- "Choice C" --> OutC["Snapshot refs/flow/experiment/<id> -> <= 3 Spikes -> Save & § Revert"]
    S3 -- "More to discuss" --> Pause["Quiet plain-chat pause (0 cards, 0 edits)"] --> S3
```

---

## Domain 1: Always-On Global Plan Approval Gate (`plugins/flow-research-resolve/rules/AGENTS.md`)

Because `plugins/flow-research-resolve/rules/AGENTS.md` uses plain Markdown with **zero** YAML frontmatter, Antigravity loads all `15` lines on every turn whenever the plugin is enabled—even if the user never types `/flow-research-resolve`.

### 1.1 Trigger Scope, `Small & Safe` Fast-Path & Inline `7`-Zone Summary

The rule fires before any workspace file edit or mutating shell command on non-trivial work (multi-file edits, new features, logic or state fixes, refactors, migrations, or `/flow-plan`, `/plan`, `/grill-me`, `/flow-research-resolve`, `/flow-discuss-design`, `/flow-refactor-audit`). It skips the full plan **only** for:
- Read-only inspection or rerunning checks.
- Edits already approved within an active skill's bounded limits (`/flow-debug` `<= 2`-file non-Front-Door/non-risk-zone fix, `/flow-plan` in-cycle tweaks).
- **`Small & Safe` edits**: `<= 2` files, **zero** Risk Zones, **zero** Shared Front Doors, **zero** data-structure changes, and **zero** logic or state changes (what the app computes, saves, or allows). If an edit outgrows `Small & Safe` mid-flow, the agent must halt immediately and present a plan.

To catch dangerous edits without loading heavy rules early, `rules/AGENTS.md` embeds an inline **`7`-Risk-Zone summary** matched by path, diff keywords, or `GEMINI.md`: *(1)* auth/login/sessions, *(2)* security rules (`firestore.rules`, storage), *(3)* payments/billing, *(4)* DB schema/migrations, *(5)* secrets/`.env`/deploy config, *(6)* user-data deletion, and *(7)* outbound email/SMS/notifications. Matching a Risk Zone forces full planning and triggers `plugins/flow-spec-check/rules/reliability-loop.md` (auto-running embedded `/flow-spec-check` Mode `3` before close-out).

### 1.2 Mandatory `4`-Point Foundation & Reuse Check

Every `implementation_plan.md` must pair its Goal, ordered file changes, and verification steps with `4` architectural checks:
1. **Front Doors & UI**: Reuse `GEMINI.md`, `docs/PROJECT_MAP.md`, central theme tokens, and shared packages; register any new Shared Front Door.
2. **States**: Explicitly handle happy path, empty, loading/saving, and error states via discriminated state unions (never bolting on extra booleans).
3. **Concurrency & Interruptions**: Account for mid-flow back/close navigation, double-tap/re-entrancy guards (`RequestGuard`, `AsyncSerialQueue`, `AbortController`), offline/retry safety, and background sync.
4. **Evolution & Security**: Prefer clean refactors over bolt-on flags, verify DB/backup compatibility, delegate `firestore.rules` changes to `firestore-rules-author`, sync `GEMINI.md` / `docs/PROJECT_MAP.md`, and optionally record a 1-line **Intentional Prototype Shortcut** (`Rule bent | Why | Cleanup trigger`—strictly forbidden for Execution Floor Guard or Security per `REQ-11`).

### 1.3 Neutral Approval Gate, Quiet Pause & Read-Only `exit_plan_mode` Hand-Off (`NFR-04`)

Once `implementation_plan.md` is written (`UserFacing: true`, `RequestFeedback: true`), the agent presents a neutral `ask_question` prompt (`"Do you approve this implementation plan?"`, `["Approve", "More to discuss"]`), intentionally omitting `(Recommended)` on `Approve` and removing `"Request changes"` so users are never nudged into rubber-stamping. Choosing **`More to discuss`** triggers a quiet pause: a brief plain-chat prompt with zero cards, zero workspace edits, and zero mutating commands until the developer replies in free text.

If Antigravity's Read-Only Plan Mode blocks `write_file`, `rules/AGENTS.md` invokes `exit_plan_mode` with a strict **ARTIFACT-ONLY** instruction: the execution turn may **only** write `implementation_plan.md` and call `ask_question` (`["Approve", "More to discuss"]`) before ending the turn—re-entering Plan Mode if supported or falling back inline if both fail, and **never** executing edits before explicit `Approve` in a subsequent turn (including after `/flow-plan`, `/plan`, and `/grill-me`).

```mermaid
sequenceDiagram
    participant U as "Developer"
    participant A as "Agent (Plan Mode / Normal)"
    participant G as "rules/AGENTS.md Gate"
    U->>A: "Request non-trivial edit or Step 4 Choice B"
    A->>G: "Check Small & Safe + 7 Risk Zones"
    alt "Read-Only Plan Mode blocks write_file"
        A->>U: "exit_plan_mode (ARTIFACT-ONLY: write implementation_plan.md + Approve gate)"
    else "Normal write_file allowed"
        A->>U: "Write implementation_plan.md (4-Point Check) + ask_question"
    end
    alt "User picks More to discuss"
        U->>A: "More to discuss"
        A->>U: "Quiet pause (0 cards, 0 edits); re-enter Plan Mode if supported"
    else "User picks Approve in subsequent turn"
        U->>A: "Approve"
        A->>U: "Execute approved plan phases"
    end
```

---

## Domain 2: Setup Prerequisites, Read-Only Tracing & `2–3` Option Arbitration

### 2.1 Prerequisites & Progressive-Disclosure Bundle (`plugins/flow-research-resolve/`)

| Asset / Prerequisite | Role & Progressive-Disclosure Budget | Fallback / Precondition |
| :--- | :--- | :--- |
| **`plugins/flow-research-resolve/plugin.json`** | `v0.4.1`, `6`-key manifest, `3` `suggestedPrompts`, `assets/logo.svg` | Synced atomically via `scripts/sync-plugins.ps1` |
| **`rules/AGENTS.md`** (`15` lines) | Always-on Plan Approval Gate, `Small & Safe`, `7` Risk Zones, `4`-Point Check | Plain Markdown (zero YAML frontmatter) |
| **`skills/flow-research-resolve/SKILL.md`** (`111` lines) | Trigger-only description (`Use when ... (/flow-research-resolve)`), Steps `0–4` | Defers `<= 2`-file bugs to `/flow-debug` |
| **`references/board-template.md`** (`101` lines) | `6`-section `research-resolution-board.md` schema (`UserFacing: true`) | Rendered inline in chat if Plan Mode denies `write_file` |
| **`references/resolution-template.md`** (`115` lines) | `8`-section `*-resolution.md` spec + Choice B/C execution recipes | Creates `docs/specs/` on demand if missing |
| **Git + Read-Only Search / `search_web`** | Required for Choice C `refs/flow/experiment/<id>` & SDK version verification | Step `0` halts if no active codebase workspace is open |

### 2.2 Step 0–1: Fast-Path Registry Lookup & `3`-Mode Autonomous Tracing

1. **Step 0 (Workspace & Registry Lookup, `REQ-05`)**: Verifies an active codebase workspace in `<user_information>` (halting on empty workspaces to route greenfield ideas to `/flow-discuss-design`). Inspects `docs/PROJECT_MAP.md` first (`SCR-001`+, Shared Front Doors, Smart Doc Index), then `GEMINI.md` (*Screen ID Lookup Table* & *Shared Capabilities Registry*), `docs/specs/`, legacy `DEBUG_SCREEN_ID_MAP.csv` / `W-SCR-xxx` only if present, and imported sibling packages (e.g., `../log_core`). Whenever the target screen, feature, file, or symptom is clear, it proceeds directly to Step `1` without pre-clarification delays.
2. **Step 1 (Read-Only Trace & Source-Driven Version Verification, `REQ-01`, `REQ-02`)**: Before Turn `1`'s substantive explanation, the skill traces end-to-end read-only (or via a read-only `research` subagent): **Entry Point** (`SCR-xxx`/route/CLI) -> **State & Coordination** (notifier/store/state union vs. booleans) -> **Domain & Service Layer** (Shared Front Doors, calculators, gateways) -> **Data & External Boundary** (SQLite/Firestore/REST/OS bridge). It adapts across `3` lenses:
   - **Mode A (Feature Change / Extension)**: Current flow, `GEMINI.md` Front Doors, state/data owners, and coupling.
   - **Mode B (Complex / Multi-File Bug)**: Symptom trace through state transitions, async guards (`RequestGuard`, `AsyncSerialQueue`, `AbortController`, listeners), error handling, and data writes.
   - **Mode C (Complex Workflow / Bottleneck)**: End-to-end lifecycle mapping to expose duplication, layer leaks, or fragile state machines.
   - **Source-Driven Version Checks**: Reads exact dependency versions from `pubspec.yaml`, `package.json`, `pyproject.toml`, or `build.gradle*` and pairs them with `search_web` before evaluating version-sensitive SDK options—never guessing API support from training memory.

### 2.3 Step 2–3: Live Board, `2–3` Solution Options & Clickable `ask_question` Protocol

In Step `2`, the agent writes `<appDataDir>/brain/<conversation-id>/research-resolution-board.md` (`UserFacing: true`, `RequestFeedback: false`) across `6` sections (`board-template.md`): *(1)* Goal & Mode, *(2)* `"As-Is"` Code Reality (quoted-label Mermaid `flowchart`/`sequenceDiagram`/`stateDiagram-v2` + plain-language walkthrough + `file:line` touchpoints table), *(3)* Root Cause & Callers Blast-Radius Check, *(4)* **`2–3` Candidate Solution Options** (Plain-English *How It Works*, *Blast Radius*, *Pros/Cons*, `Low`/`Medium`/`High` *Regression Risk*, and one `(Recommended)` 1-sentence engineering *Why* per `plugins/flow-refactor-audit/rules/AGENTS.md`, remaining neutral on pure UX/product preferences), *(5)* Locked Resolution & `4`-Point Check, and *(6)* Open Questions.

In chat, the agent **never** repeats the full Board verbatim (unless Plan Mode blocks `write_file`). Instead, it presents a clear cause-and-effect summary and mirrored questions above `1–4` adaptive `ask_question` cards (dropping to `1` card when a foundational choice gates downstream options, using `is_multi_select: true` where multiple behaviors apply, and never numbering labels or adding manual `"Other"`). During Step `3`, follow-up questions trigger immediate targeted read-only traces or `search_web` checks, updating the Board and `4`-Point Check until convergence surfaces the `4`-way Readiness Check (`Save resolution spec`, `Generate implementation_plan.md`, `Try it safely first`, `More to discuss`).

```text
Live Board Schema (references/board-template.md -> research-resolution-board.md)
├── 1. Investigation Goal & Symptom / Change Summary (Mode A | Mode B | Mode C)
├── 2. How It Works Right Now ("As-Is" Code Reality)
│      ├── Quoted-label Mermaid (flowchart | sequenceDiagram | stateDiagram-v2)
│      ├── Plain-language walkthrough anchored with file:///...#Lxx-Lyy links
│      └── Key Code Touchpoints & Shared Front Doors table (Registered vs. Needs Sync)
├── 3. Root Cause / Key Constraints & Callers Blast-Radius Check (incl. ../log_core)
├── 4. Candidate Solution Options (2-3 options; Blast Radius, Pros/Cons, Risk, 1-line Why)
├── 5. Locked Resolution & 4-Point Foundation Check
└── 6. Open Questions & Follow-Up Traces
```

---

## Domain 3: Triple Wrap-Up Hand-Off & Reversible `Choice C` Experiments

| Wrap-Up Choice | Output & Target Path | Lifecycle & Guardrails |
| :--- | :--- | :--- |
| **Choice A: Workspace Resolution Spec** | `<workspace>/docs/specs/<slug>-resolution.md` | Exports `8`-section spec (`As-Is` + `To-Be` Mermaid, `shared_core -> app` touchpoints, `4`-Point Check, `RES-01`+ verification, Rejected Alternatives Log, Open Questions, Revision History) + `/flow-plan` `Next Steps` & `/compact` `Session Hygiene`. |
| **Choice B: Direct Implementation Plan** | `<appDataDir>/brain/<conversation-id>/implementation_plan.md` | Populates `4`-Point Check, `shared_core -> app` phases, characterization tests, and `firestore-rules-author` delegation; stops at `Approve` / `More to discuss`; closes post-execution with `PLAN-REQ-08` `Next Steps` (`/flow-qa`, `/flow-spec-check` Mode `2`, `/flow-plan`). |
| **Choice C: Safe Experiment (`Try it safely first`)** | `refs/flow/experiment/<id>` -> `docs/specs/<slug>-resolution.md` | Off-index Git snapshot (zero branches), `<= 3` in-place spike attempts (halts immediately on 3 failures), records findings to `*-resolution.md`, previews & restores only touched paths via `reliability-loop.md` § Revert, deletes ref, **never merges rough spike code**. |

### 3.1 Choice C Mechanics: Off-Index `refs/flow/experiment/<id>` & Atomic `§ Revert`

When an architectural choice hinges on an unproven SDK capability or concurrency hypothesis, **`Try it safely first`** runs an isolated feasibility probe without creating a throwaway Git branch or leaving uncommitted spike edits behind:

```sh
# 1. Capture pre-experiment snapshot off-index (tree & index untouched; no branch created)
export GIT_INDEX_FILE=/tmp/flow-exp-index.$$
git read-tree HEAD
git add -A
tree=$(git write-tree)
rm -f "$GIT_INDEX_FILE"; unset GIT_INDEX_FILE
commit=$(git commit-tree "$tree" -p HEAD -m "flow experiment snapshot")
git update-ref "refs/flow/experiment/$EXP_ID" "$commit"

# 2. Execute <= 3 in-place spike attempts; halt immediately after 3 failures
# 3. On "Save findings & undo experiment":
#    a. Write observed constraints & findings to docs/specs/<slug>-resolution.md
#    b. Preview removals + overwrites (git diff --name-only refs/flow/experiment/$EXP_ID -- <paths>)
#    c. Restore ONLY experiment-touched paths (keeping user edits intact) & clean ref:
git reset -q
git clean -f -- <experiment-created>
git checkout "refs/flow/experiment/$EXP_ID" -- <experiment-touched>
git update-ref -d "refs/flow/experiment/$EXP_ID"
```

Because `Choice C` never merges rough exploratory code directly, any validated approach is rebuilt cleanly via `/flow-plan` with acceptance tests (`Tests-red`) written before production implementation.

---

## 3-Tier Enforcement Matrix

| Mechanism & Owner | Tier | Lifecycle Stage | How Enforced | Failure / Bypass Boundary |
| :--- | :--- | :--- | :--- | :--- |
| **Read-Only Steps `0–3` Boundary** (`SKILL.md`, `NFR-01`) | Probabilistic Prompt | Investigation & Discussion | Prohibits creating, editing, or deleting source, tests, scripts, DB rules, or build configs outside Choice C experiments; restricts writes to Board/spec/plan. | Prompt-level discipline outside Antigravity Plan Mode unless paired with read-only tool permissions. |
| **Global Plan Approval Gate & `Small & Safe`** (`plugins/flow-research-resolve/rules/AGENTS.md`) | Human / Zero-History Gate | Pre-Edit / Pre-Command | Requires `implementation_plan.md` (`4`-Point Check) and explicit `Approve` before non-trivial edits; skips only for `Small & Safe` (`<= 2` files, zero risk/Front Door/logic/state). | Relies on model adherence when Plan Mode is off; mid-flow scope creep requires an explicit stop-and-plan interrupt. |
| **Artifact-Only `exit_plan_mode` & Quiet Pause** (`rules/AGENTS.md`, `NFR-04`) | Human / Zero-History Gate | Read-Only Plan Mode Hand-Off | Restricts `exit_plan_mode` solely to writing `implementation_plan.md` + neutral `["Approve", "More to discuss"]`, pausing read-only with zero cards/edits on `"More to discuss"`. | If the host client rejects `exit_plan_mode` or lacks `enter_plan_mode`, execution falls back to inline plan text in chat. |
| **`7`-Risk-Zone Escalation & Mode `3` Doubt** (`rules/AGENTS.md`, `reliability-loop.md`) | Human / Zero-History Gate | Pre-Plan & Close-Out | Matches `7` Risk Zones by path, diff keywords, or `GEMINI.md`; forbids `Small & Safe` bypass and auto-runs embedded `/flow-spec-check` Mode `3` on `"inherit"` or stronger. | Unlisted custom sensitive directories not in `GEMINI.md` or standard diff keywords rely on human plan review. |
| **Off-Index Experiment Snapshot & `§ Revert`** (`SKILL.md` Choice C, `reliability-loop.md`) | Hard Mechanical | Safe Experiment (`Try it safely first`) | Captures `refs/flow/experiment/<id>` via temporary `GIT_INDEX_FILE` (`git write-tree` / `commit-tree`), previews touched paths, runs `git clean -f` + `git checkout <ref> -- <paths>`, and deletes ref. | Requires an initialized Git repository; non-Git workspaces fall back to hunk-safe manual undo without ref snapshots. |
| **`3`-Attempt Spike Cap & No-Merge Rule** (`SKILL.md` Choice C, `resolution-template.md`) | Probabilistic Prompt | Safe Experiment Execution | Halts after at most `3` in-place experiment attempts, records empirical findings to `docs/specs/<slug>-resolution.md`, and bans merging rough spike code directly. | Enforced by skill instructions rather than a CLI counter; disciplined teams verify `git status` clean post-revert. |
| **Source-Driven Version & `file:line` Grounding** (`SKILL.md` Step `1`, `board-template.md`) | Probabilistic Prompt | Trace & Board Authoring | Requires reading manifests (`pubspec.yaml`, `package.json`, `pyproject.toml`, `build.gradle*`) + `search_web` for SDKs and citing observed `file:///...#Lxx-Lyy` links for every `"As-Is"` claim. | Model could cite stale line numbers after external file edits unless re-read during Step `3` follow-up traces. |

---

## Failure & Recovery Traces

### Trace 1: Premature Edit & Read-Only Plan Mode Bypass Attempt

- **Context**: A developer invokes `/flow-research-resolve` to untangle a multi-file checkout state bug while Read-Only Plan Mode is active, and the agent attempts to jump straight to editing `CheckoutController.ts` or leaving Plan Mode with a full execution prompt.
- **Raw Misconfiguration / Bypass Attempt**:
  - `SKILL.md` Steps `0–3` forbid source edits; `write_file` to `research-resolution-board.md` is denied by Read-Only Plan Mode, and calling `exit_plan_mode` with *"Write plan and immediately fix `CheckoutController.ts`"* would skip human review.
- **Harness / Gate Recovery**:
  - During Steps `0–3`, the agent keeps Plan Mode active by rendering the `6`-section Research & Resolution Board **inline in chat** (`SKILL.md` line `27`). At Step `4` Choice B, `rules/AGENTS.md` triggers an **ARTIFACT-ONLY** `exit_plan_mode` solely to write `implementation_plan.md` and present neutral `["Approve", "More to discuss"]`. Choosing `"More to discuss"` enters a quiet read-only pause (zero cards, zero edits) until the user replies and later clicks `Approve`.

### Trace 2: Risk-Zone `Small & Safe` Overreach on Auth / `firestore.rules`

- **Context**: During a quick follow-up request (*"Just add a guard to `firestore.rules` and `sessionGuard.ts`"*), the change touches only `2` files, tempting the agent to treat it as a `Small & Safe` direct edit under `rules/AGENTS.md`.
- **Raw Misconfiguration / Bypass Attempt**:
  - Treating `<= 2` files as sufficient for `Small & Safe` ignores the remaining `4` conjunctive conditions (`no risk zone, no Shared Front Door, no data-structure change, no logic/state change`).
- **Harness / Gate Recovery**:
  - `plugins/flow-research-resolve/rules/AGENTS.md` §1 matches `firestore.rules` and `auth`/`session` against the `7` Risk Zones. `Small & Safe` is immediately disqualified, triggering a full `implementation_plan.md` with the `4`-Point Foundation & Reuse Check, explicit delegation of `firestore.rules` edits to `firestore-rules-author`, neutral `Approve` / `More to discuss` gating, and embedded `/flow-spec-check` Mode `3` Doubt Diff before close-out.

### Trace 3: Stale SDK Guess & Unverified Callers During Feature Investigation

- **Context**: A developer asks to extend an offline sync queue in a cross-package app (`app/` + `../log_core`), and the agent initially inspects only the UI screen file before recommending a library API from memory.
- **Raw Misconfiguration / Bypass Attempt**:
  - Skipping `docs/PROJECT_MAP.md`, ignoring `../log_core` callers, and recommending an unverified SDK flag risks breaking companion apps and citing phantom APIs.
- **Harness / Gate Recovery**:
  - Step `0` (`REQ-05`) consults `docs/PROJECT_MAP.md` and follows imports into `../log_core` (`file:line` callers blast-radius check). Step `1.3` reads `package.json` / `pubspec.yaml` for exact installed versions and runs `search_web` against official docs. Step `2` writes verified `file:///...#Lxx-Lyy` links into `research-resolution-board.md`, marks the Front-Door-reusing option `(Recommended)`, and leaves raw UX preferences neutral.

### Trace 4: Choice C Safe Experiment Hitting `3`-Attempt Cap & Clean `§ Revert`

- **Context**: Evaluating whether a third-party PDF or WebView plugin supports background streaming without blocking UI threads, the developer picks **`Try it safely first`** from the Step `3` Readiness Card.
- **Raw Misconfiguration / Bypass Attempt**:
  - Creating an ad-hoc `git checkout -b spike/pdf-test` branch, making `6` messy edits across unrelated files, or keeping half-working spike code in the working tree after a failed hypothesis.
- **Harness / Gate Recovery**:
  - Choice C (`resolution-template.md` §3) captures an off-index snapshot at `refs/flow/experiment/<id>` (zero Git branch created) using `reliability-loop.md` § Checkpoint recipe. After `3` failed in-place attempts, the agent halts immediately, writes the empirical constraints discovered to `docs/specs/<slug>-resolution.md`, previews all experiment-created/modified files, runs `§ Revert` (`git clean -f` + `git checkout refs/flow/experiment/<id> -- <experiment-touched>` while leaving user edits untouched), deletes `refs/flow/experiment/<id>`, and routes any clean rebuild through `/flow-plan`.

---

## Supporting vs. Contradicting External Evidence

| Axis | Stance | Primary Source | Author & Date | Empirical Finding | /flow-* Architectural Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Decoupled Read-Only Code Exploration & Line-Level Localization | Supporting | [SWE-Explore: Benchmarking How Coding Agents Explore Repositories](https://arxiv.org/abs/2606.07297) | Shaoqiu Zhang et al. (Jun 2026) | Evaluating read-only repository exploration across 848 issues in 203 repositories (10 languages) under a fixed line budget showed that upstream line-level recall and context ranking strongly govern downstream patch success, outperforming static retrieval while revealing that file-level hits without exact line-level causal tracing remain a major failure bottleneck. | `/flow-research-resolve` Steps `0–1` enforce a `100%` read-only Trace-First phase (`NFR-01`) prior to proposing edits—routing 1-hop through `docs/PROJECT_MAP.md` (`REQ-05`), tracing entry points (`SCR-xxx`) through state unions and Shared Front Doors to DB/API boundaries, and anchoring every `"As-Is"` claim to verified `file:///...#Lxx-Lyy` line ranges (`REQ-02`). |
| Pre-Edit Diagnosis, Multi-Option Trade-Offs & Stopping Agent Overreach | Supporting | [How Coding Agents Fail Their Users: A Large-Scale Analysis of Developer-Agent Misalignment in 20,574 Real-World Sessions](https://arxiv.org/abs/2605.29442) | Ningzhi Tang et al., Univ. of Notre Dame & Google / EMNLP 2026 (May 2026) | Observational analysis of 20,574 real-world IDE and CLI coding-agent sessions across 1,639 repositories found developer pushback in ~41% of sessions across 7 misalignment modes—including wrong project diagnosis, misread intent, constraint violations, and self-initiated overreach—with 91.49% of resolved breakdowns requiring manual human correction and misaligned runs raising next-session failure odds by 54%. | Separates causal diagnosis and trade-off arbitration from code mutation: Step `2` exposes plain-English `"As-Is"` mechanics, Mermaid flows, and `2–3` concrete options (with Blast Radius, Regression Risk, and `(Recommended)` engineering stewardship per `REQ-06`), while `plugins/flow-research-resolve/rules/AGENTS.md` blocks unapproved edits behind a neutral `Approve` / `More to discuss` gate. |
| Transactional Pre-Execution Snapshots & Atomic Spike Rollback | Supporting | [Fault-Tolerant Sandboxing for AI Coding Agents: A Transactional Approach to Safe Autonomous Execution](https://arxiv.org/abs/2512.12806) | Boyang Yan, University of Virginia (Dec 2025) | Wrapping autonomous coding-agent actions in pre-execution transactional filesystem snapshots achieved 100% rollback recovery of failed or inconsistent workspace states at ~14.5% (~1.8s) transaction overhead, avoiding heavyweight container startup while guaranteeing failed exploratory attempts leave zero residual workspace corruption. | Directly powers Choice C (`Try it safely first` -> `Save findings & undo experiment`): snapshots `refs/flow/experiment/<id>` off-index before touching code (no Git branch clutter), caps spikes at `<= 3` in-place attempts, records empirical findings to `docs/specs/<slug>-resolution.md`, and atomically restores all experiment-touched paths via `reliability-loop.md` § Revert without ever merging spike code directly. |
| Over-Exploration Latency, Termination Lag & Analysis Paralysis | Contradicting / Nuance | [Termination Lag: Coding Agents Solve Early but Stop Late](https://arxiv.org/abs/2611.14960) | Musa Cim, Burak Topcu & Mahmut Taylan Kandemir, Penn State University (Nov 2026) | Testing intermediate patches across SWE-bench trajectories showed 38–82% of successful runs achieved a valid patch on their very first source edit, yet agents spent 35–60% of median total steps on extra exploration (15–29%) and verification (48–63%)—and in 1–8% of cases, continued post-solution tinkering regressed a previously working fix. | Explains why `/flow-research-resolve` sets strict fast-path carve-outs and stopping rules: localized `<= 2`-file errors route to Anchor-First `/flow-debug` (`SKILL.md` line `13`), `Small & Safe` edits skip `rules/AGENTS.md` plan ceremony (`<= 2` files, no risk zone/Front Door/logic/state change), Step `3` triggers a Proactive Readiness Check immediately upon option convergence, and Choice C enforces a hard `3`-attempt spike cap. |
| Local Precedent Entrapment During Code Reading vs. Written Intent | Contradicting / Nuance | [Precedent or Intent? What Coding Agents Follow When Evolving Existing Code](https://arxiv.org/abs/2610.38244) | Haichao Zhu, Geyang Xu, Zhaorui Yang, Jiyuan Wang & Qian Zhang (Oct 2026) | Controlled and open-source evolution trials revealed coding agents copy local repository precedent over default best practices in 359/360 conflicting runs (96% local-file adoption vs. 4% sibling-file adoption), showing raw `"As-Is"` code reading entraps agents into cloning legacy anti-patterns unless overridden by explicit written priority rules and recorded intent (lifting joint compliance from 0/120 to 117/120). | Prevents `"As-Is"` archaeology from cementing legacy tech debt: `/flow-research-resolve` audits every traced touchpoint against `GEMINI.md` Shared Front Doors and explicit state-union Laws (`board-template.md` §2–§5), marks `(Recommended)` on clean refactors over bolt-on precedents, and exports explicit `"To-Be"` intent plus a Rejected Alternatives Log to `docs/specs/<slug>-resolution.md` (`Choice A`) to steer `/flow-plan`. |
| Frontier Exploration Token Cost vs. Delegated Read-Only Explorers | Contradicting / Nuance | [Cost-Effective Repository Exploration for Agentic Issue Localization](https://arxiv.org/abs/2608.29675) | Mohammad Nour Al Awad & Sergey Ivanov (Aug 2026) | Evaluating 999 tasks on IssueLoc-Bench inside a standardized read-only interactive harness showed open-ended frontier-model exploration dominates wall-clock latency and token spend, whereas delegating read-only localization to lighter explorer models retained 78–94% of reference `Hit@3` and 73–92% of `F1` while cutting mean time by 41–88% and token usage by 84–95%. | Mitigates frontier exploration cost across three mechanisms: Step `0` uses 1-hop `docs/PROJECT_MAP.md` (`SCR-001`+) and `GEMINI.md` registry routing instead of blind repo greps (`REQ-05`), Steps `1` and `3` allow delegating local file traces to a read-only `research` subagent (`SKILL.md` line `53`, `REQ-07`), and Choice A caches exact `file:line` touchpoints in `docs/specs/<slug>-resolution.md` so `/flow-plan` never re-explores from scratch. |

---

## Practical Break-Even Matrix: When Research Ceremony Loses vs. Wins

| Project / Task Profile | Pure Vibe / Without Skill | Lightweight / Fast-Path | Full Skill Workflow | Recommended Choice |
| :--- | :--- | :--- | :--- | :--- |
| **Greenfield ideation, new product feature with zero target modules, or `< 1`-day throwaway prototype** | Fast for disposable `< 300`-LOC prototypes discarded tomorrow; weak on multi-session greenfield scope discipline. | `/flow-discuss-design` (`REQ-*`/`NFR-*` product discovery with light scan and zero file-by-file archaeology) wins for greenfield apps. | Fails Step `0` workspace precondition when no codebase exists, or wastes tokens tracing unrelated files before product intent is defined. | **Skip `/flow-research-resolve`** — use **Pure Vibe** for disposable `< 1`-day spikes, or **`/flow-discuss-design`** for greenfield product specs (`SKILL.md` Step `0.1`). |
| **Obvious localized bug, stack trace, compiler/lint error, or failing test (`<= 2` production files, clear anchor, non-risk-zone)** | Fast when trivial, but risks unverified symptom-masking edits without a failing reproduction check. | **`/flow-debug` Anchor-First Fast Triage wins**: jumps straight to the error line, presents a 4-line Diagnosis Card, and fixes in 1 click. | Loses to Termination Lag (`arXiv:2611.14960`); writing a 6-section Resolution Board and comparing `2–3` architectural options adds multi-turn latency for an obvious 1-file defect. | **Lightweight / Fast-Path (`/flow-debug`)** — `SKILL.md` line `13` explicitly routes `<= 2`-file anchored bugs to `/flow-debug` (which auto-escalates back here only if multi-file complexity emerges). |
| **Small localized non-logic tweak (`<= 2` files, copy/CSS/typo adjustment, no risk zone, no Shared Front Door, no data or state change)** | Immediate edit speed, though unguarded commits can slip lint or formatting drift. | **Layer 1 `Small & Safe` Carve-Out wins** (`rules/AGENTS.md` §1): skips `research-resolution-board.md` and `implementation_plan.md`, records a silent `BeforeSnapshot` if Git exists, and relies on `save-guard.sh`. | Severe over-analysis overhead; zero architectural trade-offs exist to compare across `2–3` options. | **Lightweight / Fast-Path (`Small & Safe` Direct Edit)** — bypass both `/flow-research-resolve` and the full Plan Gate when logic, state, Front Doors, and risk zones are untouched. |
| **Medium existing-feature extension or multi-file state/async bug ready to implement immediately in one warm chat (`3–10` files)** | High risk (`~41%` misalignment rate per `arXiv:2605.29442`) of misdiagnosing callers, cloning local anti-patterns, or bolting on boolean flags. | Direct `/flow-plan` works **only** when touchpoints and design are already known; otherwise plans guess wrong integration points. | **Full Skill + Wrap-Up Choice B (`implementation_plan.md`) wins**: traces `"As-Is"` `file:line` reality and locks `1` of `2–3` options on the live Board, then transitions straight to `implementation_plan.md` without extra spec-file ceremony. | **Full Skill Workflow -> Choice B (Direct `implementation_plan.md`)** — eliminates wrong-diagnosis rework while moving directly into `Approve` & build in one warm session. |
| **Cross-package / Shared-Front-Door bottleneck, ambiguous SDK/concurrency feasibility question, or multi-session refactor (`../log_core`, `firestore.rules`)** | Catastrophic blast-radius blind spots, silent companion-app regressions, and half-baked experimental edits left polluting the worktree. | Single-pass planning without read-only caller tracing or reversible spikes risks committing to an unviable SDK assumption or cloning legacy debt (`arXiv:2610.38244`). | **Full Skill + Choice C (`Try it safely first`) & Choice A (`docs/specs/<slug>-resolution.md`) wins**: tests risky SDK/state hypotheses in `<= 3` off-index `refs/flow/experiment/<id>` attempts with atomic revert, then persists verified `file:line` touchpoints + Rejected Alternatives for fresh-chat `/flow-plan`. | **Full Skill Workflow -> Choice C (Safe Experiment) + Choice A (`*-resolution.md`)** — amortizes deep exploration across zero-pollution spike rollback and fresh-context `/flow-plan` execution. |

---

## Upstream Attribution & Credits

- **Obra Superpowers** — [`https://github.com/obra/superpowers`](https://github.com/obra/superpowers) *(MIT)*: Trigger-only `SKILL.md` frontmatter description, root-cause tracing before fix proposals, and anti-rationalization enforcement behind read-only investigation and plan-approval gates.
- **Addy Osmani Agent Skills** — [`https://github.com/addyosmani/agent-skills`](https://github.com/addyosmani/agent-skills) *(MIT)*: Structured pre-edit repository exploration, explicit multi-option architectural trade-off framing, and human-in-the-loop plan approval checkpoints.
