# Technical Deep Dive (Part 8): `/flow-refactor-audit` — 17-Lens Architectural Health & Debt Burn-Down

> **Audience & Scope**: Written for engineers, tech leads, and maintainers running `/flow-refactor-audit` across greenfield or brownfield repositories. Where `/flow-debug` isolates a single failing trace and `/flow-security-audit` red-teams exploit paths, `/flow-refactor-audit` stops architectural decay before "Feature #6 collapse"—combining an ultra-lean always-on rule layer (`rules/AGENTS.md` + `4` `model_decision` topic rules), `17` orthogonal inspection lenses + stack overlays, `4` parallel read-only specialist subagents, and a two-phase, test-gated execution pipeline protected by `pre-refactor-YYYYMMDD` Git restore tags.

---

## Executive Thesis: Read-Only Triage First, Reversible Splits Second

AI-assisted coding accelerates initial feature delivery, yet multi-session prototyping routinely introduces four failure modes: duplicated API/DB plumbing bypassing shared Front Doors, overlapping boolean flags hiding broken UI state machines, silent security/schema drift between client rules and backend code, and speculative AI "cleanup" rewrites that break working behavior.

`/flow-refactor-audit` counters all four with four non-negotiable safeguards (`SKILL.md`, `NFR-01`–`NFR-03`):

1. **100% Read-Only Assessment (Steps 0–2)**: Zero workspace files, configs, scripts, CI, or rules are created, edited, or deleted before scope selection and plan `Approve`—writing only `<appDataDir>/brain/<conversation-id>/refactor_audit_report.md` (plus `docs/FLOW_STATUS.md` and `docs/audit-history.md` if `Audit Report Only` is selected).
2. **Evidence Before Recommendations**: Every `REF-xxx` finding must cite verified `file:///...#Lxx-Lyy` line ranges, classify honestly as `Confirmed Defect`, `Probable Risk`, or `Improvement Opportunity` (an oversized `>400` LOC file alone is strictly `Improvement Opportunity`), and score **Priority (`P0`–`P3`)**, **Effort (`S`/`M`/`L`)**, and **Regression Risk (`Low`/`Medium`/`High`)** independently.
3. **No Speculative Rewrites & Behavior Preservation**: Style-only rewrites are banned. Every remediation card answers *"What existing behavior could this break, and how will we verify it hasn't?"* and requires **characterization tests** before splitting fragile logic.
4. **Decision Memory (`docs/audit-history.md`)**: Reads `<workspace>/docs/audit-history.md` upfront and honors *Previously Accepted Trade-Offs* unless newly broken or worsened.

---

## Domain 1: 3-Layer Architectural Rule Engine (`rules/AGENTS.md` + `4` Topic Rules)

To avoid front-loading thousands of stack-specific tokens into every conversation, `plugins/flow-refactor-audit/rules/` separates universal always-on invariants from on-demand `model_decision` topic guidance (`REQ-07`):

### 1.1 Always-On Layer 1 SSOT (`rules/AGENTS.md` — `9` Lines, Zero YAML Frontmatter)

Loaded across every Antigravity session (explicitly deferring to Layer 3 workspace `GEMINI.md` overrides when declared), `rules/AGENTS.md` codifies `5` Laws:

- **Law 1 — One Front Door & Reuse**: UI views handle layout and interactions only—no raw external APIs, DB queries, OS bridges, inline domain math, or magic visual constants in screens. Consult `docs/PROJECT_MAP.md` (`GEMINI.md` / shared packages) before adding helpers; extract duplicates on second use (*"Rule of Two"*); register new Front Doors in `docs/PROJECT_MAP.md`.
- **Law 2 — Explicit State**: Past a 2-state toggle, refactor to explicit discriminated state unions (`sealed class`, `enum`, TypeScript `status` union) with exhaustive handling—never bolting on correlated booleans or nullable sidecars.
- **Law 3 — Async Safety & Observability**: Guard Save, Submit, Delete, Import, Outbound Message, and Sync triggers against double-taps and out-of-order races (`RequestGuard`, `AbortController`, serial queues, idempotency keys). Drive spinners declaratively from state (never imperative modal dialogs), cancel timers/streams/listeners on dispose/unmount, and ban empty `catch` blocks.
- **Law 4 — Data & Multi-Layer Security Parity**: Enforce auth and ownership server- or DB-side (never UI-only), use storage-appropriate atomicity, guard loaders for older schemaless records, and delegate `firestore.rules` edits strictly to `firestore-rules-author`.
- **Law 5 — Modularity & Behavior Preservation**: Split files before `>400–500` lines (`>400` LOC triggers early-warning scans), never rewrite working code purely for style, and add characterization tests before splitting fragile logic.

### 1.2 Four On-Demand `model_decision` Topic Rules

| Rule File | Trigger Scope | Core Invariants & Mechanics |
| :--- | :--- | :--- |
| **`shared-code-buckets.md`** | Creating/refactoring shared modules, theme, gateways, repos, auth, calculators, parsers, or formatters | Centralizes shared capabilities across **7 Buckets**: (1) Design Tokens, Theme & Shared UI Primitives; (2) Outbound Gateways; (3) Data Access Repositories / Stores; (4) Auth, Roles & Permissions; (5) Domain Math, Validation & Business Policies; (6) Import, Export, Backup & Parsing Pipelines; (7) Device/OS Bridges, Formatters & Concurrency Guards. Enforces `Consult -> Reuse -> Register` in `docs/PROJECT_MAP.md`, Rule of Two, and mechanical import/global boundaries via a non-destructive **Scoped Ratchet** on brownfield repos. |
| **`storage-data-integrity.md`** | Modifying SQL schemas/migrations, NoSQL queries, batches, transactions, rules, or local file persistence | **Relational SQL**: ACID transactions, 1:1 schema-to-model parity, pre-migration backups, FK/hot-filter indexes, SQL `WHERE` vs. domain predicate parity, RLS + backend auth. **Document / NoSQL**: intentional `writeBatch` vs. `runTransaction`, schemaless missing-field defaults, bounded `limit`/pagination + composite indexes, `firestore-rules-author` rule sync, and independent Cloud Function/server role checks. **Local Files / APIs**: atomic temp-file + rename, format version headers, and draft crash recovery. |
| **`ui-screens-and-debug-ids.md`** | Creating/editing UI screens, modals, banners, render loops, or `DebugScreenId` overlays | Requires single atomic immutable view-controller snapshots (zero stale sibling fields while loading, mutually exclusive banners, disabled Close/Dismiss during destructive/restore writes), zero disk/network/heavy compute in 60fps `build()`/render loops, zero background-sync clobbering of active text input, and a dev-only `DebugScreenId` marker (`SCR-001`+, red background, bright white text, `kDebugMode` / `__DEV__` / `NODE_ENV !== 'production'`, hidden in production with opt-in Settings toggle, synced to `docs/PROJECT_MAP.md`). |
| **`day-0-greenfield.md`** | Bootstrapping a new greenfield repo or running Slice `#0` / Phase 0 before Feature `#1` | Canonical **Slice `#0`** (*Law 6*, brand-new repos only; Cycle 1 capped to `1` anchor screen `SCR-001`): **1–8 Universal Core** (Git/`.gitignore` secret hygiene, strict `0`-warning linter, layer boundaries + mechanical AST/unit gate, Context Kit + zero-dep map check, `# >>> flow save-guard >>>` `scripts/save-guard.sh`, 1 smoke test + `test/fixtures/`, `dev`/`prod` env & backup skeleton, central security Front Doors) + **9–11 UI Apps Only** (central theme/tokens, 3 UI primitives + `DebugScreenId`, and `SCR-001` with `idle / loading / ready / error` union). |

---

## Domain 2: 3 Audit Modes, Setup Prerequisites & Universal Core + Overlays

### 2.1 Right-Sized Audit Modes & Setup Prerequisites (`REQ-03`)

`/flow-refactor-audit` inspects `docs/PROJECT_MAP.md`, `GEMINI.md` (**Screen ID Lookup Table** + **Shared Capabilities Registry**), `docs/audit-history.md`, and legacy `DEBUG_SCREEN_ID_MAP.csv` (if present), then sizes the scan to one of three modes:

1. **Mode 1 — Module Lock-In *(~5-min hardening)***: Audits a single newly prototyped feature, `SCR-xxx` screen, or uncommitted/latest diff + immediate dependencies before the next slice begins.
2. **Mode 2 — Pit-Stop Audit *(every ~4–5 features or design pivot)***: Audits files changed across the last `~5–15` commits (or since the last `docs/audit-history.md` entry) plus their shared Front Doors, state controllers, and security/data boundaries.
3. **Mode 3 — Deep Overhaul Audit**: Exhaustive codebase-wide sweep across all screens, state controllers, shared capabilities, repositories, backend functions, schemas/rules, and release config.

**Setup Prerequisites**:
- **Git & Diff History**: Required for `git status --short`, Mode 2 commit windows, and post-approval `pre-refactor-YYYYMMDD` restore tags (non-Git workspaces warn and confirm before proceeding without tags).
- **Static Analyzer & Fast Test Runner**: Required for Step 1 baseline health checks (`flutter analyze`, `eslint`/`tsc`, `ruff`, `pytest`) and Step 4 `0`-warning sub-phase gates.
- **Mechanical Map Check & Context Kit**: `docs/PROJECT_MAP.md` (`<= 200` lines) + `GEMINI.md` (`<= 120` lines) paired with a zero-dependency case-exact map check (`scripts/check-map.mjs`, `pytest`, or `flutter test` per `mechanical-checks.md`).
- **Specialist Rules Delegation**: `firestore-rules-author` subagent whenever `firestore.rules` requires edits (if unavailable, execution halts and reports blocked rule changes).

### 2.2 Layer 1 Universal Core (`17` Lenses) + Layer 2 Stack Overlays (`REQ-02`)

Step 0 always loads `references/universal-core-lenses.md` (`17` lenses partitioned across 4 specialists, including `11-UI` and `11-DB`) and auto-loads stack overlays based on detected manifests—scanning shared core packages alongside consuming apps (`log_core` + `FitLog` + `BiteLog`) and sequencing fixes strictly `shared_core -> apps`:

1. **Lens 1 — Implicit State Machines & Dead-End UI**: Hunts 2+ correlated booleans, raw string tags paired with nullable sidecars, non-atomic `AsyncValue`/`Result` sibling fields, simultaneous success/error banners, and dead/unreachable validation states.
2. **Lens 2 — Async Races, Leaks & Double-Taps**: Audits Save/Submit/Delete/Import/Outbound/Sync triggers for re-entrancy locks, `RequestGuard`/`AbortController` latest-wins guards, unawaited `initState()`/`useEffect` startup races, `showDialog` double-pop traps, and timer/stream/listener leaks.
3. **Lens 3 — Data Integrity & Multi-Layer Security Parity**: Verifies SQL ACID transactions + RLS/backend parity, NoSQL `writeBatch` vs. `runTransaction` + server/Cloud Function auth bypass checks, and local atomic temp-file + rename writes.
4. **Lens 4 — Monoliths, Duplication & Dead Code**: Flags `>400–500` LOC multi-responsibility files (classified strictly as `Improvement Opportunity` when no active bug exists), near-duplicate logic blocks, dead code, and abandoned prototype scripts.
5. **Lens 5 — Offline, Multi-Device & API Resilience**: Audits rate-limit traps (`DEMO_KEY`), missing timeouts, swallowed offline errors, non-idempotent SMS/email/payment retries, split-brain overwrites, and mutable API fallback side-channels.
6. **Lens 6 — Production & Agent Readiness (`AX`)**: Verifies `.env`/secret hygiene, release/R8/minification config, and runs the mechanical map check against `docs/PROJECT_MAP.md`, `GEMINI.md` (**Screen ID Lookup Table** + **Shared Capabilities Registry**), and legacy `DEBUG_SCREEN_ID_MAP.csv`.
7. **Lens 7 — Architectural Drift & Layer Boundaries**: Detects competing screen-to-DB patterns across sessions, circular imports, hidden business logic inside `index.*`/`types.*` barrel files, and missing mechanical boundary rules (**Scoped Ratchet** in Phase 2).
8. **Lens 8 — Business Rules & Workflow Consistency**: Traces eligibility, pricing/totals, opt-out checks, closed-day locks, and permissions across UI, CSV imports, background jobs, Cloud Functions, and admin scripts.
9. **Lens 9 — Schema Evolution & Backward Compatibility**: Audits versioned SQL migrations + pre-migration backups (`SafeDatabaseOpener`), 1:1 schema-to-model parity, NoSQL schemaless nullish defaults (`??`), and backup/API version headers.
10. **Lens 10 — Error Handling & Observability**: Hunts empty `catch` blocks, exposed raw stack traces, missing error context, and outbound calls lacking structured correlation IDs or audit trails (`commsLog`).
11. **Lens 11 (`11-UI` & `11-DB`) — Performance, Render Hygiene & Query/Billing Efficiency**: `11-UI` bans disk I/O, network calls, and heavy math inside 60fps `build()`/render loops; `11-DB` catches SQL N+1 loops/missing FK indexes and unbounded Firestore `getDocs`/`onSnapshot` queries missing `limit` or composite indexes.
12. **Lens 12 — Accessibility & UX Consistency**: Checks radio vs. checkbox misuse, ARIA/semantic labels on icon buttons, keyboard Tab/modal focus traps, unsaved-draft back-navigation prompts, and responsive layouts.
13. **Lens 13 — Configuration & Feature Lifecycle**: Flags hardcoded endpoints/magic constants, split defaults across `.env`/DB/backend, and stale feature flags.
14. **Lens 14 — Dependency & Supply-Chain Health**: Inspects manifests/lockfiles (`pubspec.yaml`, `package.json`, `requirements.txt`, `*.csproj`, `Cargo.toml`, Gradle) for unused, deprecated, conflicting, or over-privileged packages.
15. **Lens 15 — Testability & Regression Protection**: Flags untested critical business rules, security rules, and UI-coupled logic needing **characterization tests** before structural splits.
16. **Lens 16 — Operational Recovery & Change Safety**: Verifies backup/restore round-trips (secrets + data + tombstones), migration rollback paths, and explicit `dev` vs. `prod` guards on destructive scripts.
17. **Lens 17 — Shared Code, Design Tokens & "One Front Door Per Capability"**: Hunts hardcoded `#hex`/`Color(0x...)` values, duplicate modals/banners/buttons, and bypassed Front Doors across the 7 Shared-Code Buckets.

Auto-loaded Layer 2 stack overlays specialize those 17 lenses for:
- **Flutter / Dart / Android / Wear OS (`references/flutter-android-lenses.md`, on `pubspec.yaml` / `android/`)**: Targets `ChangeNotifier`/`StatefulWidget` multi-bool flags -> Dart 3 `sealed class` unions, unawaited `initState()`/`dispose()`, `RequestGuard` & `AsyncSerialQueue`, `showDialog` double-pop bugs, `TextEditingController` sync clobbering, `speech_to_text` timer races, `log_core` multi-app sharing, mutable `_lastSource` side-channels, `SafeDatabaseOpener.backupIfMigrationPending`, `draft_items` JSON sealed-state persistence, SQL `WHERE` vs. `.isBlocking` parity, Android `ContentProvider` `sinceEpochMs` delta watermarks + tombstones, Wear OS `ForegroundService` (`foregroundServiceType="health"`), per-scope Health Connect prompts, strict `analysis_options.yaml` (`0` warnings), and R8 `proguard-rules.pro` reflection rules.
- **Web / React / JS / TS / Firebase (`references/web-firestore-lenses.md`, on `package.json`, `firebase.json`, or `firestore.rules`)**: Targets competing `useState(false)` booleans -> status unions/`useReducer`, `useEffect` `onSnapshot` unsubscribe leaks and form clobbering, `AbortController` sequence guards, `src/` vs. `functions/` vs. `scripts/` Front-Door and business-rule parity (eligibility, permissions, SMS opt-out), `writeBatch` vs. `runTransaction`, Cloud Functions / Admin SDK completely bypassing `firestore.rules` (verifying `context.auth` + caller roles independently), schemaless nullish defaults (`??`), unbounded `getDocs`/`onSnapshot` billing traps, `firestore.indexes.json` composite parity, webhook/Twilio retry idempotency, and `VITE_*`/`REACT_APP_*` client secret exposure.

---

## Domain 3: Deterministic Baseline, Parallel Specialist A–D & Scoped Ratchet

Step 1 runs deterministic CLI diagnostics first (`git status --short`, recent commits in Mode 2, `>400` LOC source scan skipping `node_modules`/`.dart_tool`/`build`/`dist`, static analyzer/linter, and fast baseline tests) before dispatching read-only `research` subagents—each receiving **strictly its own section** of `universal-core-lenses.md` plus matching active overlay rules (`REQ-04`):

| Specialist & Tier | Assigned Lenses | Primary Inspection Focus & Deterministic Anchor |
| :--- | :--- | :--- |
| **Specialist A** (`Model: "inherit"`) | `1` Implicit State Machines, `2` Async Races/Leaks/Double-Taps, `11-UI` Render Efficiency, `12` Accessibility & UX | Micro UI state unions, imperative dialog double-pops, `RequestGuard`/`AbortController`, 60fps `build()` hygiene, ARIA/keyboard/draft safety. |
| **Specialist B** (`Model: "flash"`, unless `all-frontier`) | `4` Monoliths/Duplication/Dead Code, `7` Architectural Drift & Layer Boundaries, `8` Business Rules, `13` Config/Flags, `17` Shared Code & One Front Door | 7-Bucket Front Doors, hidden logic inside `index.*`/`types.*` barrel files, **Scoped Ratchet** boundary rules, `>400–500` LOC monoliths, cross-entry-point parity. |
| **Specialist C** (`Model: "inherit"`) | `3` Data Integrity & Multi-Layer Security Parity, `5` Offline/Multi-Device/API Resilience, `9` Schema Evolution, `11-DB` Query/Index/Billing Efficiency | SQL ACID & RLS parity, NoSQL `writeBatch` vs. `runTransaction`, Cloud Function auth bypass checks, schemaless `??` defaults, bounded queries, retry idempotency. |
| **Specialist D** (`Model: "flash"`, unless `all-frontier`) | `6` Production & AX Readiness, `10` Error Handling & Observability, `14` Dependency Health, `15` Testability & Regression Protection, `16` Operational Recovery | Empty `catch` blocks, secret hygiene, characterization-test candidates, backup/restore round-trips—runs & quotes the mechanical map check first (hand-checking `docs/PROJECT_MAP.md` + `docs/maps/*.md` case-exactly only if no check exists per `mechanical-checks.md`, flagging the gap). |

**Subagent Scaling & Fault Handling**: Broad Mode 2 / Mode 3 launches `4` parallel read-only subagents; focused Mode 2 (`<= 5` single-layer files) scales down to `2` subagents (`inherit` A+C, `flash` B+D); `1–3` file Mode 1 runs directly or via `1` focused subagent. Partial subagent failures or timeouts are disclosed explicitly under **Section 6: Skipped / Incomplete Lenses & Coverage Gaps**; if all subagents fail, execution halts without proposing remediation plans.

### 3.1 Brownfield Boundary Adoption via Scoped Ratchet

Instead of enabling repo-wide AST import bans that break CI on dozens of legacy screens, Phase 2 installs **Scoped Ratchet** boundaries on newly added or refactored slices first:

```json
// Example ESLint Scoped Ratchet (protects refactored slices at 0 errors without blocking legacy builds)
{
  "overrides": [
    {
      "files": ["src/features/billing/**", "src/shared/**"],
      "rules": {
        "no-restricted-imports": ["error", { "patterns": ["firebase/firestore"] }],
        "no-restricted-globals": ["error", "fetch"]
      }
    }
  ]
}
```

Python projects use `[tool.ruff.lint.per-file-ignores]` with `TID251`; Kotlin projects pair Detekt `ForbiddenImport` with `detekt-baseline.xml`; Dart/Flutter projects enforce `flutter_test` dependency-import tests scoped to new/migrated libraries.

### 3.2 Mechanical Map Freshness & Case-Exact Verification (Specialist D)

Under Lens `6` (*Production & Agent Readiness*), Specialist D never relies on visual memory or case-insensitive Windows filesystem checks alone:
- **Deterministic First**: Runs the repository's automated map check (`scripts/check-map.mjs`, `tests/test_project_map.py`, or `flutter test`) and quotes its exact output in the report.
- **Case-Exact Contract (`mechanical-checks.md`)**: Strips fenced code blocks, enforces the `<= 200`-line map cap (traversing `docs/maps/<domain>.md` sub-maps), checks every backticked path **case-exactly** against parent directory entries (catching `Src/App.ts` vs. `src/app.ts` on Windows before Linux CI breaks), and catches unmapped watched files outside default ignores (`*.test.*`, `index.*`, `types.*`, `archive/**`).
- **Missing-Check Fallback**: Only when no automated check exists does Specialist D hand-verify `docs/PROJECT_MAP.md` + `docs/maps/*.md` and log the missing mechanical check as an actionable finding alongside `GEMINI.md` (**Screen ID Lookup Table** + **Shared Capabilities Registry**).

---

## Domain 4: Two-Gate Approval, `pre-refactor-*` Tags, Two-Phase Execution & `REF` Stamp

1. **Step 2 Report & Scope Gate (`references/audit-report-template.md`)**: Writes `refactor_audit_report.md` (`UserFacing: true`, `RequestFeedback: false`, `7` sections: Front-Door Inventory, 4-Specialist/17-Lens A–F Scorecard, Prioritized Findings Matrix, Remediation Cards with optional Mermaid `stateDiagram-v2`/`flowchart`, Previously Accepted Decisions, Skipped Lenses, and Phased Roadmap), then calls `ask_question` with `4` choices: `(Recommended) Plan Full Phased Refactor`, `Plan P0 & P1 Stabilization Only`, `Audit Report Only`, or `More to discuss` (quiet plain-chat pause—no cards, zero workspace mutations).
2. **Step 3 Plan Gate & Git Restore Tag**: Follows `plugins/flow-research-resolve/rules/AGENTS.md` (4-Point Check, Read-Only Plan Mode, neutral `Approve` / `More to discuss` gate) to author `implementation_plan.md` ordered `shared_core -> app` and `Phase 1: Characterization Tests & Surgical P0/P1 Fixes -> Phase 2: Shared Capabilities, Explicit State Unions & Modular Splits`. **Only after** explicit `Approve` and before editing source files, verifies Git status per repo (warning/confirming on dirty working trees or non-Git workspaces; never pushing unless asked) and creates annotated tag `pre-refactor-YYYYMMDD` (`-HHMM` or `-2` on same-day collisions; preserved alongside `reliability-loop.md` checkpoints). Any `firestore.rules` edit delegates strictly to `firestore-rules-author` (halting and reporting blocked steps if unavailable).
3. **Step 4 Test-Gated Execution, Registry Sync & `REF` Stamp**: Executes one sub-phase at a time—running characterization tests *before* splitting fragile modules and requiring a green gate (`0` static analyzer/linter warnings + passing tests) before advancing, or halting with rollback guidance to `pre-refactor-YYYYMMDD` (suggesting `/compact` or a fresh chat pointing at `implementation_plan.md` between Phase 1 and Phase 2). Syncs `docs/PROJECT_MAP.md`, `GEMINI.md` (plus legacy `DEBUG_SCREEN_ID_MAP.csv` if present), appends `docs/audit-history.md`, stamps `REF` readiness in `docs/FLOW_STATUS.md` on Modes 2–3, and closes with the `PLAN-REQ-08` `Next Steps` + `Session Hygiene` block.

### 4.1 Post-Approval Restore Tags, Decision Memory & `REF` Readiness Ledger

```sh
# Created strictly AFTER explicit Approve and BEFORE source edits:
git tag -a pre-refactor-20261218 -m "Restore point before flow-refactor-audit execution"
# Same-day collision disambiguation: pre-refactor-20261218-1430 (or -2)
```

- **Dirty Working Trees & Non-Git Workspaces**: Before tagging, Step 3 inspects `git status` per affected repository; uncommitted changes trigger a stash/checkpoint confirmation first, and non-Git workspaces require explicit user confirmation to proceed without tag-level rollback.
- **Decision Memory (`docs/audit-history.md`)**: Logs date, audit mode, `pre-refactor-YYYYMMDD` tag, resolved `REF-xxx` IDs, and explicitly accepted/deferred trade-offs so subsequent sweeps skip intentional deferrals unless newly broken or worsened (`NFR-02`).
- **`docs/FLOW_STATUS.md` `REF` Readiness (`readiness-ledger.md`)**: `REF` is a **`MilestoneTracked`** gate (blocks `ready-*` release tags **only** if `Failed`) qualified by Mode 2 (Pit-Stop) or Mode 3 (Deep Overhaul)—never Mode 1 targeted-only alone. Passing with `0` open `P0`/`P1` on a clean scope resets `slicesSincePass = 0` and clears any active `pit-stop` snooze; leaving open `P0`/`P1` findings (including `Audit Report Only` runs with unresolved critical/high items) stamps `Failed`; reaching `slicesSincePass >= 4` automatically transitions `REF` to `Needs re-check` (`Stale`) on read.

---

## 3-Tier Enforcement Matrix Across `/flow-refactor-audit`

| Mechanism & Owner | Tier | Lifecycle Stage | How Enforced | Failure / Bypass Boundary |
| :--- | :--- | :--- | :--- | :--- |
| **Baseline Diagnostics & Map Freshness Check** (`SKILL.md` Step 1, Specialist D, `mechanical-checks.md`) | Hard Mechanical | Step 1 Audit | Runs `git status`, `>400` LOC scan, static analyzer (`0` warnings), baseline tests, and case-exact `PROJECT_MAP.md` checks before reporting. | Unwatched directories or ignored patterns skip map checks; projects without an automated map check fall back to manual path verification with a flagged gap. |
| **Scoped Ratchet Boundary Gates** (`shared-code-buckets.md`, `day-0-greenfield.md`, Specialist B) | Hard Mechanical | Phase 2 Refactor | Applies `no-restricted-imports`/`globals`, Ruff `TID251`, Detekt `ForbiddenImport`, or unit-test boundary checks incrementally via overrides/baselines on touched modules. | AST import rules catch bypassed Front Doors, not inline domain math or `#hex` literals; bypassed if lint configs are edited or `--no-verify` is used. |
| **Characterization Test + `0`-Warning Sub-Phase Gate** (`SKILL.md` Steps 3–4, `Law 5`) | Hard Mechanical | Step 4 Execution | Requires characterization tests before splitting fragile logic and a green analyzer (`0` warnings) + passing test run after every sub-phase before advancing. | Test gates verify only asserted behaviors; under-specified characterization tests can miss undocumented UI side effects or timing behaviors. |
| **Post-Approval `pre-refactor-YYYYMMDD` Restore Tag** (`SKILL.md` Step 3, `REQ-06`) | Hard Mechanical | Pre-Edit Gate | Creates an annotated Git tag per affected repo (`-HHMM`/`-2` on collisions) strictly after `Approve` and before source edits; preserved across checkpoints. | Non-Git workspaces or uncommitted dirty trees require explicit user confirmation and lose tag-level rollback unless stashed/committed first. |
| **Step 2 Scope Gate & Step 3 Neutral Plan Approval Gate** (`SKILL.md` Steps 2–3, `flow-research-resolve/rules/AGENTS.md`) | Human / Zero-History Gate | Steps 2–3 | Blocks planning and all file mutations behind `ask_question` scope selection, `implementation_plan.md`, and neutral `Approve` / `More to discuss` prompts. | Relies on the user actually inspecting `REF-xxx` evidence and remediation cards rather than rubber-stamping `Approve` on large diffs. |
| **`firestore-rules-author` Delegation Mandate** (`Law 4`, `SKILL.md` Step 3, `storage-data-integrity.md`) | Human / Zero-History Gate | Step 3 / Step 4 | Strictly delegates all `firestore.rules` edits to the specialized `firestore-rules-author` subagent and halts if unavailable in the environment. | Cannot verify live Firebase production behavior alone without local `@firebase/rules-unit-testing` emulator tests or Cloud Function parity checks. |
| **Always-On Laws 1–5 & 4 `model_decision` Topic Rules** (`rules/AGENTS.md`, `rules/*.md`) | Probabilistic Prompt | All Sessions / Step 1 | Shapes daily coding (One Front Door, explicit state unions, async safety, storage parity, `DebugScreenId`) and guides 4-specialist LLM inspection. | Probabilistic prompt adherence degrades over long conversations without deterministic Step 1 diagnostics, Step 4 test gates, and Scoped Ratchets. |

---

## Adversarial & Failure-Mode Traces

### Trace 1: Brownfield `no-restricted-imports` Big-Bang Failure vs. Scoped Ratchet

- **Context**: A legacy React + Firebase app has `34` existing screens importing `firebase/firestore` directly while a team runs `/flow-refactor-audit` Mode 2 after adding a new `BillingPage` screen.
- **Raw Attempt**: Enabling a repo-wide ESLint `no-restricted-imports` error globally on Day 1 breaks CI with `34` legacy lint errors, tempting the team to revert the rule or sprinkle `eslint-disable-next-line` everywhere.
- **Scoped Ratchet Enforcement**: Specialist B (`Lens 7`, `shared-code-buckets.md`) documents the legacy files under `docs/audit-history.md` (or targeted Phase 2 backlog), installs ESLint `overrides` enforcing `no-restricted-imports` at `0` violations on `src/features/billing/**` and `src/shared/**` immediately, and ratchets legacy directories downward only as they are touched.

### Trace 2: Unawaited `initState()` + Competing Booleans vs. Dart 3 `sealed class` + `RequestGuard`

- **Context**: A Flutter screen (`SCR-004`) holds `_isLoading`, `_isSaving`, and `_hasError` booleans, calls an unawaited key loader in `initState()`, and uses an imperative `showDialog` spinner with `Navigator.pop(context)` inside both `try` and `catch`.
- **Raw Attempt**: A user taps Save before the API key finishes loading, throws an exception, and triggers `Navigator.pop` twice—popping the entire `SCR-004` route off the navigation stack and leaving overlapping error/loading banners.
- **Audit Catch & Refactor**: Specialist A (`flutter-android-lenses.md`) cites exact lines as `Confirmed Defect (P0)`, replaces the three booleans with a Dart 3 `sealed class` state union (`Loading / Ready / Saving / Error`) driving a declarative spinner (`Law 2` / `Law 3`), awaits key readiness, and adds `RequestGuard` against rapid filter/save races.

### Trace 3: Cloud Function Bypassing `firestore.rules` + Non-Idempotent Twilio Retry

- **Context**: A Web + Firebase app locks down client writes tightly in `firestore.rules`, but an `onCall` Cloud Function sends Twilio SMS reminders without checking caller roles or passing an idempotency key.
- **Raw Attempt**: Any authenticated volunteer can invoke the `onCall` endpoint directly (since Admin SDK bypasses `firestore.rules` completely), and transient network retries trigger duplicate SMS texts to clients.
- **Audit Catch & Remediation**: Specialist C (`web-firestore-lenses.md`, `storage-data-integrity.md`) flags the missing `context.auth` + role check and missing idempotency key as `Confirmed Defect (P0)`. Step 3 delegates any `firestore.rules` sync strictly to `firestore-rules-author`, pairs server role verification with an idempotent `commsLog` write, and verifies via emulator tests.

### Trace 4: Speculative Oversized-File Rewrite Without Characterization Tests vs. `pre-refactor-*` Gate

- **Context**: A `620`-line `OrderCalculator.ts` handles legacy tax rounding and shipping discounts without unit tests; an agent proposes rewriting it from scratch into three clean classes in one edit.
- **Raw Attempt**: Applying a blind LLM rewrite changes rounding edge cases on older schemaless records—introducing a silent regression (`6.6–7.4%` risk in empirical studies) with no baseline tests or Git tag to detect or revert it.
- **Audit Guardrail Enforcement**: Mandatory Safeguard 2 downgrades the `>400` LOC finding on its own to `Improvement Opportunity`, Safeguard 3 bans style-only rewrites, Step 3 creates `pre-refactor-YYYYMMDD` post-`Approve`, Phase 1 writes frozen-fixture characterization tests first, and Phase 2 splits the module only behind a `0`-warning + green test gate.

---

## Supporting vs. Contradicting External Evidence

| Axis | Stance | Primary Source | Author & Date | Empirical Finding | /flow-* Architectural Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| AI-Induced Code Clones & Refactoring Collapse | Supporting | [AI Copilot Code Quality: 2025 Data Suggests 4x Growth in Code Clones](https://www.gitclear.com/ai_assistant_code_quality_2025_research) | Bill Harding & Matthew Kloster, GitClear (Jan 2025) | Analyzing 211 million non-autogenerated changed lines (2020–2024) across enterprise and Big Tech repos showed refactored "moved" lines fell from ~24–25% (2021) to 9.5% (2024) while copy-pasted lines rose from 8.3% to 12.3%—overtaking moved code for the first time alongside a 4x surge in duplicated code blocks. | Pairs always-on Law 1 (`One Front Door & Reuse` + Rule of Two across `shared-code-buckets.md`'s 7 buckets) with `/flow-refactor-audit` Mode 1 (*Module Lock-In*) and Mode 2 (*Pit-Stop* every ~4–5 features) so Specialist B (Lenses 4, 7, 17) catches bypassed Front Doors and duplicated plumbing before clones ossify. |
| Sliced Context & Multi-Perspective Defect Review | Supporting | [Towards Practical Defect-Focused Automated Code Review](https://arxiv.org/abs/2505.17928) | Junyi Lu et al., ISCAS & Kuaishou / ICML 2025 (May 2025) | On industrial C++ merge requests linked to historical high-severity faults, pairing targeted variable-lifecycle context slicing with a multi-role review/validation pipeline and priority filtering doubled Key Bug Inclusion (2x over standard single-pass LLMs, up to 10x over prior baselines) while proving oversized context distracts reviewers and lowers defect recall. | Step 1 avoids dumping all 17 lenses into one mega-prompt: it slices `universal-core-lenses.md` (+ active Flutter/Android or Web/Firestore overlay) across Specialists A–D so micro UI state/async races (Specialist A) are never drowned out by macro drift (Specialist B) or DB/security checks (Specialist C), requiring exact `file:///...#Lxx-Lyy` evidence. |
| Incremental Lint Ratcheting vs. Big-Bang Rewrites | Supporting | [How we evolve code: Notion's "ratcheting" system using custom ESLint rules](https://www.notion.com/blog/how-we-evolved-our-code-notions-ratcheting-system-using-custom-eslint-rules) | Ankit Sardesai & Jake Teton-Landis, Notion Engineering (Mar 2025) | Turning new architectural AST rules into global errors on brownfield codebases causes risky big-bang rewrite branches, while demoting them to warnings breeds alert fatigue; freezing per-file legacy baselines (`eslint-seatbelt`), failing CI strictly on net-new violations, and auto-ratcheting counts downward on edits safely burns down debt incrementally. | Specialist B (Lens 7) and `shared-code-buckets.md` / `day-0-greenfield.md` explicitly forbid Day-1 breaking global bans on brownfield repos—mandating Phase 2 **Scoped Ratchet** boundary adoption (`no-restricted-imports`/`globals`, `TID251`, `ForbiddenImport`, or unit-test fallback) plus `docs/audit-history.md` Decision Memory for accepted legacy deferrals. |
| Silent Behavioral Regressions in Unguarded LLM Refactoring | Contradicting / Nuance | [An Empirical Study on the Potential of LLMs in Automated Software Refactoring](https://arxiv.org/abs/2411.04444) | Bo Liu, Yanjie Jiang, Yuxia Zhang, Nan Niu, Guangjie Li & Hui Liu (Nov 2024) | Evaluated across 180 real-world refactorings from 20 projects, 7.4% of ChatGPT (`13/176`) and 6.6% of Gemini (`9/137`) refactoring solutions were behaviorally unsafe—silently altering external program semantics or breaking syntax when applied directly without deterministic validation. | Treats raw LLM refactoring as a regression hazard: `/flow-refactor-audit` stays 100% read-only through Step 2, tags an annotated `pre-refactor-YYYYMMDD` Git restore point post-approval, mandates **Phase 1 characterization tests** before Phase 2 structural splits (`Law 5`), and halts with rollback guidance if any sub-phase fails its `0`-warning analyzer + test gate. |
| Specialist-Agent Redundancy Without Execution Grounding | Contradicting / Nuance | [Do Specialist Agents Help Code Verifiers? An Execution-Grounded Re-Evaluation of Multi-Agent Code Verification](https://arxiv.org/abs/2511.16708) | Shreshth Rajan, Harvard University (Nov 2025) | Across 164 `HumanEvalFix` pairs and 450 `SWE-bench Verified` patches, splitting a single LLM judge into 4 role-prompted specialists (correctness, security, performance, style) yielded no accuracy lift over a single judge—adding only 0.030 bits of unique information (vs. 0.268 bits if independent) while multiplying token cost. | Avoids naive persona duplication and blind 4x fan-out: Step 1 anchors every audit in deterministic CLI execution first (static analyzer, baseline tests, `>400` LOC scan, mechanical map check), assigns orthogonal artifact slices rather than generic personas, scales down to `1` agent/direct on `1–3` file Mode 1 and `2` agents on `<= 5` file Mode 2, and pins Specialists B & D to `flash`. |
| Shallow Aesthetic Agent Churn vs. Deep Structural Debt | Contradicting / Nuance | [Agentic Refactoring: An Empirical Study of AI Coding Agents](https://arxiv.org/abs/2511.04824) | Kosei Horikawa, Hao Li, Yutaro Kashiwa, Bram Adams, Hajimu Iida & Ahmed E. Hassan, NAIST & Queen's University (Nov 2025) | Auditing tens of thousands of real-world commits by OpenAI Codex, Claude Code, and Cursor showed agents explicitly target refactoring in 26.1% of commits, yet overwhelmingly churn low-level cosmetic edits (*Rename Variable*, *Change Variable Type*) that yield minimal design-smell reduction and fail to resolve cross-module architectural debt. | Counteracts cosmetic churn via **Mandatory Safeguard 3** and **Law 5**: bans style-only speculative rewrites, classifies oversized files alone honestly as `Improvement Opportunity` (never inflated to `Confirmed Defect`), enforces a human Step 2 Scope Gate (`Full` / `P0–P1 Only` / `Audit Report Only` / `More to discuss`), and sequences approved Phase 2 refactors `shared_core -> app`. |

---

## Practical Break-Even Matrix: When Full Refactor Ceremony Loses vs. Wins

| Project / Task Profile | Pure Vibe / Without Skill | Lightweight / Fast-Path | Full Skill Workflow | Recommended Choice |
| :--- | :--- | :--- | :--- | :--- |
| **Throwaway `< 1`-day prototype, hack-day UI spike, or one-off migration script (`< 300` LOC, zero persistent user data or second session)** | Fastest path; zero read-only report, restore-tag, or characterization-test overhead on disposable code. | Unnecessary ceremony when code will be discarded before a second feature lands. | Loses heavily; 4-specialist scanning, report review, and two-phase refactoring cost far more tokens and time than the prototype's total lifespan. | **Pure Vibe / Without Skill** — skip `/flow-refactor-audit` entirely when the codebase has no maintenance horizon or production blast radius. |
| **Single newly prototyped feature, `SCR-xxx` screen, or `1–3` file uncommitted diff right before starting the next slice** | Fast today, but leaks ad-hoc `#hex` styles, overlapping `isLoading`/`isSaving` booleans, and Front-Door bypasses into subsequent slices. | **Wins** via **Mode 1 (`Module Lock-In`)**: runs direct or `1`-subagent inspection (`~5` min) across changed files + immediate dependencies without 4-agent fan-out. | Overkill; dispatching 4 parallel codebase-wide subagents for a 2-file screen diff burns quota across untouched modules. | **Lightweight / Fast-Path (`/flow-refactor-audit` Mode 1: Module Lock-In)** — lock in state unions and shared Front Doors locally before copy-paste drift spreads. |
| **Periodic health check after `~4–5` feature slices (`REF.slicesSincePass >= 4`) or a focused `<= 5`-file single-layer design pivot** | Accumulates cross-slice architectural drift, stale `PROJECT_MAP.md` paths, and subtle async double-tap/race bugs ("Feature #6 collapse"). | **Wins** via **Mode 2 (`Pit-Stop Audit`)**: scopes strictly to the last `~5–15` commits + shared Front Doors, scaling to `2` subagents (`inherit` A+C, `flash` B+D) on `<= 5` single-layer files. | Full codebase Mode 3 Deep Overhaul re-audits stable untouched subsystems already cleared in `docs/audit-history.md`. | **Lightweight / Fast-Path (`/flow-refactor-audit` Mode 2: Pit-Stop Audit)** — high defect/drift catch rate at fraction of full-repo token cost, resetting `REF.slicesSincePass`. |
| **Legacy brownfield onboarding or pre-freeze risk triage when the team cannot afford code edits this sprint** | Blind to latent `P0` security/billing traps (unbounded Firestore reads, Cloud Functions bypassing `firestore.rules`, non-atomic multi-table writes). | **Wins** via **Mode 2/3 -> `Audit Report Only`**: executes 100% read-only Steps 0–2, logs accepted deferrals in `docs/audit-history.md`, and stamps honest `REF` status in `docs/FLOW_STATUS.md` with zero source edits. | Executing Phase 1 + Phase 2 code splits during a release freeze introduces unnecessary diff churn. | **Lightweight / Fast-Path (`Audit Report Only` Scope Option)** — capture line-cited `REF-xxx` visibility and decision memory now, deferring code mutations safely. |
| **Mature multi-package or production app after `15+` rapid AI commits, multi-layer SQL/Firestore + Cloud Functions, or pre-launch hardening** | High probability of silent regressions, duplicate Twilio/payment retries, auth parity gaps, and dangerous unguarded AI "cleanup" rewrites. | Mode 1 or `P0/P1`-only skips Phase 2 Front-Door consolidation, state-union refactors, `>400` LOC splits, and **Scoped Ratchet** mechanical boundaries. | **Wins**: 4 parallel Specialists (`A`/`C` `inherit`, `B`/`D` `flash`) surface micro + macro defects together, `pre-refactor-YYYYMMDD` + Phase 1 characterization tests protect behavior, and Phase 2 installs **Scoped Ratchet** guards. | **Full Skill Workflow (`/flow-refactor-audit` Mode 3 -> Full Two-Phase Refactor)** — pays back full audit + characterization-test investment by preventing big-bang rewrite failure. |

---

## Upstream Attribution & Credits

- **Addy Osmani Agent Skills** — [`https://github.com/addyosmani/agent-skills`](https://github.com/addyosmani/agent-skills) *(MIT)*: Codifying recurring review lessons into mechanical harness boundaries, multi-tier security/data parity checks, and anti-rationalization verification gates.
- **Obra Superpowers** — [`https://github.com/obra/superpowers`](https://github.com/obra/superpowers) *(MIT)*: Trigger-only `SKILL.md` frontmatter hygiene, `"Name the Break"` characterization/regression test discipline, and evidence-backed review rigor.
