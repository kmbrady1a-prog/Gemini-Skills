# AI Development Playbook & Copy-Paste Prompts

A practical, plain-English guide for building solid, maintainable software through **prototype → iterate → verify → launch** using the **`/flow-*`** Antigravity workflow suite—whether your project targets **Web/React, iOS/Android/Flutter, Python, C#, Node/TypeScript, SQL, NoSQL/Firestore, or local files**.

---

## Why This Workflow Exists

Prototyping freely and discovering features as you build is a superpower, not a mistake. Big maintenance and security headaches only happen when:
1. Prototype #1 sets messy patterns (raw database calls in UI screens, hardcoded colors, competing boolean flags) that every future AI chat copies.
2. AI agents take quiet shortcuts mid-build (silencing warnings, skipping tests, leaving stubs) or undo intentional pivots across chats.
3. Months go by without a spec-drift check, automated QA pass, architectural checkup, or attacker-mindset security review.

This workflow combines **4 always-on global rules** + **6 on-demand topic rules** + **9 focused `/flow-*` plugins** *(with 5 plugins—`/flow-plan`, `/flow-debug`, `/flow-qa`, `/flow-discuss-design`, and `/flow-security-audit`—adding zero always-on rules so per-turn prompt overhead stays lean)*:

### Always-On Global Rules *(Active Automatically in Every Chat)*
- **Project Map & Low-Token Routing** (`flow-project-map/rules/AGENTS.md`): Checks `docs/PROJECT_MAP.md` first before broad searches, runs the repo's map-freshness check when present, flags ghost paths rather than guessing, offers one-time setup when unmapped, and keeps maps updated on structural changes.
- **Mandatory Plan & Approval Gate** (`flow-research-resolve/rules/AGENTS.md`): Requires a reviewable `implementation_plan.md` + 4-Point Foundation Check + neutral `Approve` / `More to discuss` gate before editing code (fast-path skipped for Q&A and confirmed `/flow-debug` `<= 2`-file non-Front-Door fixes).
- **Execution Floor, Test Quality & Technical Rigor** (`flow-spec-check/rules/AGENTS.md`, `<= 10` lines): Blocks silent lint/type/security suppressions, skipped/deleted tests, weakened assertions, empty `catch` blocks, and production `TODO` stubs; enforces Evidence-Before-Done, Prove-It/Stop-the-Line, `"Name the Break"` hand-derived test quality (`test-quality.md`), and anti-sycophancy, verify-first, YAGNI pushback, and clarify-all-before-fixing rigor (`receiving-code-review.md`).
- **Architectural & Shared-Code Guardrails** (`flow-refactor-audit/rules/AGENTS.md`): Layer 1 Universal Single Source of Truth enforcing **Laws 1–5** (One Front Door & Reuse, Explicit State Unions, Async Safety & Observability, Data & Multi-Layer Security Parity with `firestore-rules-author` delegation, and Modularity `<= 500` LOC & Behavior Preservation).

### On-Demand Topic Rules & 3-Layer Precedence
- **6 On-Demand Topic Rules (`model_decision`)**: Loaded automatically only when relevant:
  - `flow-refactor-audit/rules/*.md` (`4`): `day-0-greenfield.md` (pairs Front Doors with mechanical import/global boundary & map-freshness checks), `shared-code-buckets.md` (enforces Front-Door boundaries mechanically with a non-destructive **Scoped Ratchet** on brownfield repos), `storage-data-integrity.md`, and `ui-screens-and-debug-ids.md` (`DebugScreenId` red/white overlay marker + Settings toggle for UI apps). *(Stack recipes live on demand in `flow-project-map/skills/flow-project-map/references/mechanical-checks.md`.)*
  - `flow-spec-check/rules/*.md` (`2`): `test-quality.md` (*"Name the Break"*, hand-derived literals, 3 banned slop patterns & 3 Allowed Boundaries) and `receiving-code-review.md` (anti-sycophancy, 5-point codebase check, YAGNI grep check, override protocol, and batched multi-item clarification).
- **3-Layer Precedence**: **Layer 1 Universal SSOT (`AGENTS.md`)** → **Layer 2 On-Demand Topic Rules & Stack Overlays** → **Layer 3 Project `GEMINI.md` Overrides/Exemptions**.
- **Non-Negotiable Hard Floors**: Execution Floor Guard and Law 4 Security may **never** be bent via an *Intentional Prototype Shortcut*; any valid shortcut's cleanup trigger persists to target spec **Section 7**.

### End-to-End Lifecycle
```text
[/flow-project-map (M1)] ─▶ [/flow-discuss-design] ─▶ [/flow-spec-check (M1: Goldfish)]
        │                                                       │
        │                                       (Auth/API/PII? /flow-security-audit M1)
        ▼                                                       ▼
[/flow-plan: Auto Phase 0 + Anchor SCR-001] ◀───────────────────┘
        │
        ├─▶ (Daily features & warm tweaks) ──▶ [/flow-plan] + [/flow-qa (M1)] + [/flow-refactor-audit Lock-In]
        ├─▶ (Fast bug <= 2 files) ───────────▶ [/flow-debug] ──(3+ files / Front Door)──▶ [/flow-research-resolve]
        ├─▶ (Every ~4–5 features / pivot) ───▶ [/flow-spec-check (M2)] + [/flow-refactor-audit Pit-Stop]
        │                                      + [/flow-qa (M2–3)] + [/flow-project-map (M3)]
        └─▶ (Pre-launch / Graduation) ───────▶ [/flow-security-audit (M3)] + [/flow-refactor-audit Deep Overhaul]
                                               + [/flow-qa (M2–3)] + [docs/RUNBOOK.md]
```

---

## Keeping Shared Code & UI Consistent ("One Front Door Per Job")

Think of every shared capability in your app like a **single front door** into a room. If there is only one door for sending notifications, one place defining your colors, and one module talking to the database, every screen stays consistent automatically—and fixing a rule fixes it everywhere at once.

### The 8 Shared Areas Every App Should Keep in One Place

| Area | Plain-English Examples | Why One Front Door Matters |
| :--- | :--- | :--- |
| **1. Theme, Tokens & Shared UI** | Brand/semantic colors, typography, spacing, confirmation modals, banners, loading buttons, standard Empty/Loading/Error states, `DebugScreenId` overlays, central routes & Back guards | Change a color, fix a modal, or adjust a route/auth redirect once instead of hunting through dozens of screens. |
| **2. Outbound Gateways (APIs & Msgs)** | SMS/push alerts, email notifications, AI APIs, maps, payments, webhooks | Guarantees every outbound call checks opt-outs, enforces rate/abuse caps, logs to an audit trail, and won't send duplicates on slow networks. |
| **3. Data Repositories & Sync Stores** | Reading/saving core domain records (e.g., users, projects, orders, tasks), file/media uploads, offline caches, multi-device sync | Screens never write raw DB queries or ad-hoc upload/sync logic; batch saves, timestamps, soft-deletes, and sync triggers happen consistently. |
| **4. Security, Auth & Permissions** | Client `canEdit(user)` + server `requireAuthAndRole` wrapper, central input validation/sanitization, secret loaders, safe error/log redaction | Prevents forgotten checks on new screens or backend endpoints, blocks tampered inputs, and keeps private keys/PII out of client code and logs. |
| **5. Domain Math & Business Policies** | Pricing/tax totals, eligibility checks, scheduling rules, quota limits, status-lock policies | Dashboards, reports, exports, and background jobs always calculate the exact same answer. |
| **6. Imports, Exports & Backups** | CSV/PDF/JSON parsers, encrypted backup envelopes, format version headers & backward-compatible schema migrators | Old backup files and exports still restore cleanly after you add new features later. |
| **7. Bridges, Formatters & Concurrency** | Date/timezone/currency/unit formatters, mic/camera/sensor OS bridges, double-click & stale-request guards (`RequestGuard` / `AbortController`), structured logging | Prevents timezone bugs, duplicate saves, fast-click race bugs, hardware leaks, and scattered `console.log` noise. |
| **8. Config, Env & Feature Flags** | Explicit `dev` vs. `prod` isolation, API base URLs, AI model IDs, pagination/timeout caps, runtime toggles | Prevents hardcoded constants and mismatched defaults from drifting across client apps and backend services. |

> **Golden Security Boundary ("Shared" ≠ "Client-Trusted")**: UI permission checks are for *usability* (hiding or disabling buttons), never for real security. Real access locks (`firestore.rules` / SQL RLS + server-side `requireAuthAndRole` wrappers) and private API keys must live **strictly server/database-side**—never inside a shared package imported by a browser, mobile, or desktop client.

> **Consult → Reuse → Register ("Rule of Two")**: Always check `docs/PROJECT_MAP.md` before creating helpers, and keep screen-specific layout cards inside that screen's own folder until **2–3 screens genuinely need the same thing**—otherwise shared modules turn into brittle mega-components where tweaking Screen A breaks Screen B. Register every new Front Door in `docs/PROJECT_MAP.md` in the same task.

### How Antigravity Remembers Your Front Doors (`GEMINI.md` + `docs/PROJECT_MAP.md`)
Every project keeps a compact **2-file Context Kit** managed by **`/flow-project-map`**:
1. **`GEMINI.md`** (`<= ~120` lines) — project overview, Golden Rules, Layer 3 project-specific guardrail overrides/exemptions, and low-token routing discipline.
2. **`docs/PROJECT_MAP.md`** (`<= ~200` lines) — Screen IDs (`SCR-001`+), parent-owned sub-views, **Shared "Front-Door" Modules**, and a `"Read ONLY When..."` Smart Doc Index for `docs/specs/`.

Antigravity consults these automatically on every chat so new sessions orient fast without duplicating existing Front Doors.

---

## Stage 1 — Starting a New Project (Day-0 & Slice #0 Kickoff)

Before building your first real screen, you **do not** need to know every feature you'll ever want. You only need to answer **4 Foundation Questions** (the things that are painful to change later):

### The 4 Foundation Questions
1. **Devices**: What will people run this on? *(e.g., Web browser, Mobile iOS/Android, Desktop, Companion/Wearable devices, or CLI/Backend)*
2. **Users & Roles**: Is this single-user on one device, or will different people sign in with different permissions? *(e.g., Admin vs. Editor vs. Viewer)*
3. **Internet & Offline Reality**: Will it always have steady connectivity, or does it need to work cleanly offline, on spotty mobile data, or in low-connectivity environments?
4. **Storage & Backups**: Where does data live (SQL database, NoSQL/Firestore, or local files), and how do you create a safe backup/restore point?

### Day-0 Step-by-Step
1. Create a new empty folder for the project and open it in Antigravity.
2. Run **`/flow-project-map`** (*Mode 1: New Project Scaffold*) to initialize `GEMINI.md`, `docs/PROJECT_MAP.md`, and your tailored **Slice #0** checklist (including deterministic map-freshness & mechanical Front-Door boundary checks via `references/mechanical-checks.md`).
3. Run **`/flow-discuss-design`** and answer the 4 Foundation Questions + your initial core idea (choosing **Quick Outline** for rapid iterative builds or **Deep Spec** for detailed design, with context-gated blast-radius checks, **Anti-Goals**, **Hard Boundaries & Confirmation Gates**, `Now / Next / Later` slices, inline `Key Entities & Rules`, and optional just-in-time visual mockups) to export `docs/specs/<slug>-requirements.md`.
4. Run **`/flow-spec-check`** (*Mode 1: Goldfish Spec Stress-Test*) so 3 fresh, zero-history subagents catch blind spots, ambiguity, and over-engineering before you write code.
   - *If your app handles login/roles, sensitive user data, payments, or external APIs*, also run **`/flow-security-audit`** (*Mode 1: Design Threat Model*) on the spec.
5. Run **`/flow-plan`** for Cycle 1 with the prompt below—on a brand-new repo, `/flow-plan` automatically bundles missing Slice #0 foundations as **Phase 0**, verifies a **Phase 0 Green Checkpoint** (0-warning linter + mechanical Front-Door boundary + map freshness + 1 passing smoke test), and builds your first anchor screen (`SCR-001`).

#### Copy-Paste: Cycle 1 — Auto Phase 0 (Golden Skeleton) + Anchor Screen (`/flow-plan`)
```text
/flow-plan Start Cycle 1 from our exported spec in docs/specs/.
Auto-bundle any missing Slice #0 foundations as Phase 0 before Slice 1:
1. Git repository + .gitignore protecting all secrets, .env* keys, and build/cache artifacts (plus initial clean checkpoint commit).
2. Strictest built-in compiler/typechecker/linter rules for this language (0 warnings baseline) + mechanical Front-Door import/global boundary checks (native linter rules or unit-test fallback; N/A if unsupported) so bugs, unawaited async calls, and direct SDK/global bypasses fail immediately.
3. Clean layer boundaries (UI/Entry -> State/Controller -> Front-Door Service/Repo -> DB/API) + deterministic docs/PROJECT_MAP.md freshness check (case-exact paths, <= 200-line/sub-map cap, watchedDirs + ignorePatterns) + 1 minimal vertical slice using an explicit state union.
4. Central Theme/Design Tokens file + 3 shared UI primitives (confirmation modal, error/success banner, busy/loading button) + a shared DebugScreenId wrapper (red background, bright white text) controlled by a Settings toggle for UI apps, all registered in docs/PROJECT_MAP.md.
5. 1 passing smoke test verifying our test runner works locally + a test/fixtures/ folder for frozen sample/old-version data fixtures.
6. Clear dev vs. prod environment separation, central security Front Doors matching our app scope (default-deny DB rules + server-side auth/role wrapper + shared input validation for multi-user apps; central secure storage & safe error/log redaction for local apps), and a tested backup/recovery skeleton.

Keep Cycle 1 scoped to Phase 0 plus our first anchor screen (SCR-001) so every future screen copies a solid golden example.
```

---

## Stage 2 — Prototyping, Iterating, Debugging & Verifying Safely ("Sketch Freely, Then Lock It In")

During daily feature work, use **`/flow-plan`** as your default iterative cycle *(reserving built-in `/plan` for ad-hoc, non-feature housekeeping like dependency bumps or folder cleanup)*. `/flow-plan` orients in 1 hop (running a map-freshness pre-flight before trusting `PROJECT_MAP.md`), aligns with `Key Entities & Rules` & **Hard Boundaries** (`Boundaries Preserved`), checks the 4-Point Foundation Check + `## Review Focus` (`1–5` domain/input edge cases + `Riskiest Step & Early Signal`), builds in thin verified slices with compaction-proof `[ ]`/`[/]`/`[x]`/`[~]` tracking, lets you run a **Warm Live-Tweak Loop** (`<= 2` touched files) until the screen feels right, and closes out with a 1-click verification-backed `[x]` spec, boundary allowlist, and map-checked `docs/PROJECT_MAP.md` update.

#### Copy-Paste: Build the Next Vertical Slice or Feature Update (`/flow-plan`)
```text
/flow-plan Implement the next unchecked slice (or [feature/change]) from docs/specs/, reusing existing Shared Front Doors in docs/PROJECT_MAP.md and keeping explicit state unions and local verification green.
```

### Habit A: 4 Everyday Prompts While Describing a Feature
Adding even one or two of these plain-English sentences to a feature prompt prevents most hidden bugs:
- **Halfway Exit**: *"If someone hits Back, refreshes, or closes the app halfway through, save a draft (or discard it cleanly)."*
- **Clumsy Taps & Slow Networks**: *"Don't let double-clicking Save create duplicates or send a message twice if the connection hiccups."*
- **Permissions**: *"Only Admins and Editors can edit or delete this; Viewers are read-only."*
- **Shared Front Doors**: *"Use our central theme/UI components and existing [Notifications / Database / Formatter] Front Door—don't build a separate one here."*

### Habit B: Checkpoint Git Hygiene (Video-Game Save Points)
- **Commit every green working slice** before starting the next experiment (*"Working X before trying Y"*).
- **Use a quick throwaway branch** (`git checkout -b exp/<idea>`) before a big UI or architecture pivot so rolling back is instant.
- **Explain *why* in commit messages** (not just what changed) so future chats reading `git log` don't accidentally revert an intentional pivot.

### Habit C: Real-World Seam Verification (`/flow-qa` Mode 1 + Old-Data Fixtures)
Unit tests prove isolated logic works, but prototype-and-iterate apps break most often at the **seams**:
- **Live Checklist QA (`/flow-qa` Mode 1)**: Walks live user journeys step-by-step against your specs using the 3-tier Test Oracle, strict **production hard-block & DB-binding verification**, synthetic `QA_SYNTH_*` test data, human checkpoints (e.g., OAuth/2FA), and `/flow-debug`-ready failure reports.
- **Frozen Old-Version Fixtures (`test/fixtures/`)**: Keep 1–2 sample backup exports or older DB documents from an earlier version in `test/fixtures/` so every schema/model change proves backward compatibility automatically.

#### Copy-Paste: Live Seam Verification (`/flow-qa` Mode 1)
```text
/flow-qa Run Mode 1 (Live Checklist QA) on our newly built journeys using synthetic QA_SYNTH_* test data against local/emulator targets only. Verify UI flows, console/network logs, and DB state, and surface any failures with redacted /flow-debug hand-off blocks.
```

### Habit D: Fast Bug Fixes vs. Deep Code Traces + Pivot Memory
- **Routine localized bugs (`<= 2` production files, not a Shared Front Door)**: Use **`/flow-debug`** for Anchor-First triage, Front-Door bypass detection (escalating unless you explicitly approve a temporary hotfix override; inline theme literals & math remain checked here since import linters only catch module imports/globals), a compact 4-line Diagnosis Card + 1-click confirmation, and Prove-It + lint/boundary + `git diff` suppression-tampering verification (automatically escalates if 3+ files, Front Doors, or ambiguous root causes are involved).
- **Complex bugs, Shared Front Doors, or changing existing features (`3+` files)**: Use **`/flow-research-resolve`** to trace the current code ("As-Is" Mermaid flow + `file:line` evidence) and compare 2–3 clean options before planning changes.
- **Pivot Memory**: Whenever an iteration **intentionally changes behavior** away from your original spec, check off or update that `REQ-*` line during `/flow-plan` close-out (or run `/flow-spec-check` Mode 2 after a sprint) so future chats don't fight your past self.

#### Copy-Paste: Fast Bug Triage (`/flow-debug`)
```text
/flow-debug [Paste exact error message, failing test, or screen/symptom here]. Diagnose read-only first and give me the 4-line Diagnosis Card before editing code.
```

#### Copy-Paste: Deep Code Trace & Option Comparison (`/flow-research-resolve`)
```text
/flow-research-resolve Trace how [feature / screen / bug] works in code right now (read-only first), verify exact installed SDK/package versions if relevant, and compare 2–3 clean options before we plan changes.
```

### The 5-Minute "Module Lock-In" Habit
Right when you finish tinkering with a screen and think, *"Yes, I like how this works—ready for the next feature,"* pause for 5 minutes and run this prompt **before** starting the next feature:

#### Copy-Paste: 5-Minute Module Lock-In Prompt (`/flow-refactor-audit` Mode 1)
```text
/flow-refactor-audit Run in Module Lock-In mode (read-only first) on the feature/screen we just built.
Check for:
- Competing boolean flags or stuck/dead-end states
- Double-tap, Back-button, slow-network, or listener-leak bugs
- Any bypassed Front Doors (raw colors, duplicate modals, raw database/API calls, or inconsistent business rules)
- Updating docs/PROJECT_MAP.md (Screen IDs + Shared Front Doors) and adding focused characterization tests

Show me what you found in plain English before changing any code.
```

---

## Stage 3 — Periodic Pit-Stops, E2E/Visual QA & Drift Control (Every ~4–5 Features or After a Big Pivot)

### Warning Signs It's Time for a Pit-Stop
- Fixing a small bug in one place unexpectedly breaks something elsewhere.
- You notice duplicate records, stuck loading spinners, or buttons acting differently across screens.
- You've made several rapid pivots and aren't 100% sure every spec requirement is actually built cleanly.
- Antigravity starts taking noticeably longer to inspect or edit one huge file, or `docs/PROJECT_MAP.md` has stale paths.

#### Copy-Paste: Spec-vs-Code Drift & Floor Check Prompt (`/flow-spec-check` Mode 2)
```text
/flow-spec-check Run Mode 2 (Spec-vs-Code Drift & Floor Check, read-only first) across docs/specs/ against our current code and tests.
Run the Map-vs-File-Tree Integrity Check on docs/PROJECT_MAP.md, split Real Gaps vs. Intentional Evolution across REQ-*/NFR-*, and report any Floor Guard or Boundary-Rule Erosion shortcuts (lint suppressions, disabled boundary rules, ignorePatterns tampering, skipped tests, TODO stubs) so I can decide whether to update the spec or queue gaps to /flow-plan.
```

#### Copy-Paste: Periodic Pit-Stop Refactor Prompt (`/flow-refactor-audit` Mode 2)
```text
/flow-refactor-audit Run a Pit-Stop Audit (read-only first) across the features and commits we've added recently.
Focus on implicit state machines, async/listener races, data & security rule parity, shared Front Door bypasses, and oversized files.
Present your plain-English findings report before making any edits.
```

#### Copy-Paste: Repeatable E2E Suite or Visual Smoke Sweep (`/flow-qa` Modes 2 & 3)
```text
/flow-qa Run Mode 2 (Repeatable E2E Suite) and/or Mode 3 (Visual & Viewport Smoke Sweep across 1280x800 desktop and 390x844 mobile SCR-xxx screens) using synthetic QA_SYNTH_* data against local/emulator targets only.
```

*(Tips: After a Pit-Stop refactor that moves or splits files, run **`/flow-project-map`** Mode 3 to run the repo's map check, prune ghost paths, segment large maps into `docs/maps/<domain>.md`, and enforce `GEMINI.md <= ~120` / `docs/PROJECT_MAP.md <= ~200` lines. For a single risky diff like auth, rules, payments, or migrations, run **`/flow-spec-check`** Mode 3 [Doubt Diff] or **`/flow-security-audit`** Mode 2 [Targeted Red-Team].)*

---

## Stage 4 — Pre-Launch Security, Deep Overhaul, Final QA & Day-2 Operations

Before launching a major version, opening an app to real users, or graduating a prototype into daily production use, run these complementary final gates:

#### Copy-Paste: Pre-Launch Red-Team Security Audit Prompt (`/flow-security-audit` Mode 3)
```text
/flow-security-audit Run Mode 3 (Full Pre-Launch Red-Team Audit, read-only first, local/emulator checks only) across the codebase, auth/roles, APIs / backend endpoints, database/storage security rules, secrets, and dependencies.
Give me the plain-English exploit report grouped by severity so I can approve fixes and Prove-It negative security tests.
```

#### Copy-Paste: Full Deep-Overhaul Audit Prompt (`/flow-refactor-audit` Mode 3)
```text
/flow-refactor-audit Run a full Deep-Overhaul Audit (read-only first) across the entire codebase, including frontend, backend/services, database schemas/security rules, shared code, release config, and GEMINI.md / docs/PROJECT_MAP.md.
Give me the full plain-English report grouped by P0–P3 priority so I can choose what we fix now vs. accept for later.
```

After resolving P0/P1 findings, run a final **`/flow-qa`** (Modes 2 & 3) pass with production hard-block and synthetic `QA_SYNTH_*` fixtures before deploying.

### Prototype → Production Graduation Checklist *(Day-2 Ops)*
Once an app moves past prototype into real use, create a 1-page **`docs/RUNBOOK.md`** covering:
- [ ] **Dev vs. Prod Isolation**: Exact commands/env flags to switch targets safely so experiments never touch live user data.
- [ ] **Crash & Error Visibility**: Error boundary + structured logging / error reporting (e.g., Sentry, Crashlytics) enabled so failures in the wild aren't silent.
- [ ] **Pre-Migration Backup Command**: Exact steps to snapshot/export live data before running any schema or data migration.
- [ ] **Repeatable Deploy Order**: Exact sequence (e.g., `1. Run tests & linter` → `2. Deploy DB rules & composite indexes` → `3. Deploy backend services / APIs` → `4. Build & deploy client app` → `5. Run 5-minute Golden Smoke-Test`).
- [ ] **Rollback Steps**: How to revert app, backend services, and security rules cleanly if a release misbehaves.

### How Decisions & Safety Restore Points Are Tracked
- **Decision Memory**: `/flow-refactor-audit` records accepted trade-offs in `docs/audit-history.md`, `/flow-security-audit` records accepted/deferred risks in `docs/security-history.md`, and `/flow-plan` persists any still-open **Intentional Prototype Shortcut** cleanup triggers into target spec **Section 7**, so future audits respect intentional choices.
- **Git Restore Tags**: Before modifying code, `/flow-refactor-audit` creates `pre-refactor-YYYYMMDD` and `/flow-security-audit` creates `pre-security-YYYYMMDD`.
  1. **List your saved restore tags**:
     ```text
     git tag -l "pre-*"
     ```
  2. **Restore safely with Antigravity** *(avoids accidental data loss)*:
     ```text
     Restore this workspace cleanly back to our Git tag pre-refactor-YYYYMMDD (check git status first and confirm with me before discarding anything).
     ```

---

## Session Hygiene & Prompt-Caching Tips

- **Warm vs. Fresh Chats**: Stay in a warm chat for direct follow-up tweaks in the same files; run `/compact` at clean cycle handoffs (after exporting a spec, finishing a `/flow-plan` cycle, or between audit phases), or start a fresh chat referencing `@docs/specs/<slug>-requirements.md`.
- **Right-Size Effort**: Pair routine bug fixes (`/flow-debug`) with Low/Medium thinking effort, and reserve High effort for architecture, security audits, or hard bugs.
- **Targeted References**: Point to exact files with `@file` (or rely on `docs/PROJECT_MAP.md`) instead of letting the agent scan directories blindly.
- **Toggle Stack Plugins Between Chats**: Enable/disable stack-specific plugins and MCP servers *between* conversations—never mid-chat—so your prompt cache prefix stays warm.

---

## Quick Slash-Command Cheat Sheet

| Command | When to Reach for It |
| :--- | :--- |
| **`/flow-project-map`** | Starting a new project (**Mode 1: Scaffold**), onboarding an existing repo (**Mode 2: Scan**), or running deterministic map checks & pruning stale paths (**Mode 3: Health Check**; recipes in `mechanical-checks.md`). |
| **`/flow-discuss-design`** | Turning an idea or rough notes into `Now / Next / Later` slices, **Anti-Goals**, **Hard Boundaries**, optional visual mockups & `Key Entities & Rules` in `docs/specs/*-requirements.md`. |
| **`/flow-spec-check`** | Right after design (**Mode 1: Goldfish Stress-Test**), during/after building (**Mode 2: Drift, File-Tree Map, Boundary Erosion & Floor Check**), or before merging risky code (**Mode 3: Doubt Diff**); backed by always-on rigor (`AGENTS.md`) + `test-quality.md` & `receiving-code-review.md`. |
| **`/flow-plan`** | Default iterative **"Plan & Build a Cycle"** workflow—Step 1 map pre-flight, Phase 0 boundary/map checkpoint, `Boundaries Preserved`, `## Review Focus` (+ `Riskiest Step`), `[ ]`/`[/]`/`[x]`/`[~]` tracking, Warm Live-Tweak Loop, and `[x]` spec + `PROJECT_MAP.md` sync. |
| **`/flow-debug`** | Fast-start bug triage (`<= 2` prod files, non-Front-Door, zero bypasses) with Anchor-First reads, 4-line Diagnosis Card, and Prove-It + lint/boundary + suppression-diff checks. |
| **`/flow-research-resolve`** | Tracing how existing code works right now ("As-Is" Mermaid flow), resolving 3+ file/Front-Door bugs, checking SDK versions, and comparing 2–3 fix options. |
| **`/flow-qa`** | Automated QA against non-prod targets: **Mode 1 (Live Checklist)**, **Mode 2 (Repeatable E2E Suite)**, or **Mode 3 (Visual & Viewport Smoke Sweep)**. |
| **`/flow-refactor-audit`** | Right after prototyping a feature (**Mode 1: Module Lock-In**), every ~4–5 features (**Mode 2: Pit-Stop**), or before launch (**Mode 3: Deep Overhaul**), including brownfield **Scoped Ratchet** boundary adoption & deterministic map audits. |
| **`/flow-security-audit`** | Sensitive new designs (**Mode 1: Design Threat Model**), auth/API/rules changes (**Mode 2: Targeted Red-Team**), or before launch (**Mode 3: Full Pre-Launch Red-Team**), checking Security Front-Door boundary hardening. |
| **`/plan`** *(built-in)* | Ad-hoc, non-feature housekeeping (dependency bumps, CI tweaks, folder cleanup) outside `/flow-plan`. |
| **`/grill-me`** *(built-in)* | When you want Antigravity to interview you interactively to resolve tough design decisions. |
| **`/boost`** *(built-in)* | Deep multi-perspective thinking and extra-rigorous verification for tricky architecture or hard bugs. |
| **`/compact`** *(built-in)* | When a chat session gets long and you want to summarize context at a milestone to keep responses fast and sharp. |
