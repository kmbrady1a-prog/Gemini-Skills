# Requirements Specification: `/flow-qa` Automated QA Testing Plugin

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
After building a new application from a specification (**First Build**) or completing a large refactoring plan (such as a multi-screen refactor in a Web + Firestore volunteer-management app), developers face long, repetitive manual QA checklists in their test environments. None of the existing 7 `/flow-*` skills runs the live application end-to-end like a real user to verify multi-screen journeys, visual states, data persistence, and auth/permission behavior. Naive AI testing also fails when it tests isolated diffs without navigation paths or treats buggy code as the expected behavior.

### Goals
- Provide a reusable, stack-agnostic `/flow-qa` Antigravity plugin that automates end-to-end functional, data, and visual QA verification across both **First Builds** and **post-refactor / feature passes**.
- Support a **hybrid engine**: immediate live walkthroughs for ad-hoc checklists and visual sweeps, plus repeatable coded E2E suites (e.g., Playwright, Maestro, Flutter `integration_test`) for fast, deterministic regression checks.
- Ship with lazy-loaded v1 overlays for **Web (Browser/Playwright)**, **Firebase/Firestore Emulators**, and **Mobile (Maestro & Flutter `integration_test`)**, while allowing any future tech stack to work through the stack-agnostic core or add new overlays without rewriting the skill.
- Enforce strict safety and quality discipline: hard block on production environments, zero-secret & zero-PII synthetic test data, clean human-in-the-loop checkpoints, per-journey isolation, dependency-aware failure cascading, and `/flow-debug`-ready evidence reports.

### Explicit Non-Goals / Deferred Scope
- Running automated QA (writes, auth attempts, or automated sweeps) against production URLs or production databases (hard block to prevent mutations, side-effectful GETs, rate-limit triggers, or account lockouts).
- Editing application production source code during QA runs (bugs are reported with concrete evidence and handed off to `/flow-debug` or `/flow-research-resolve`).
- Bypassing CAPTCHAs, anti-bot walls, authentication controls, or real payment gates (always pause cleanly for a human checkpoint).
- Adding always-on global rules under `plugins/flow-qa/rules/` (zero background token overhead).
- CI/CD cloud pipeline orchestration (e.g., GitHub Actions matrix setup) — deferred to a future iteration.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Stack-agnostic Antigravity plugin targeting Windows (`~/.gemini/config/plugins/` synced via [`scripts/sync-plugins.ps1`](../../scripts/sync-plugins.ps1) with `-Direction PushToGlobal|PullFromGlobal`), supporting any web, mobile, backend/API, or desktop test environment—with v1 fast-path overlays for Web (built-in `browser` subagent + Playwright), Firebase/Firestore Emulators, and Mobile (Maestro + Flutter `integration_test`).
- **Stack / Integration Context**: Standalone native Antigravity plugin (`plugins/flow-qa/plugin.json`, `README.md`, `assets/logo.svg`, `skills/flow-qa/SKILL.md`, and on-demand `skills/flow-qa/references/` overlays) coordinated with:
  - [`docs/PROJECT_MAP.md`](../PROJECT_MAP.md) (`SCR-001`+ top-level screen inventory and shared Front-Door modules).
  - [`docs/specs/*-requirements.md`](.) Acceptance Criteria (`REQ-*` / `NFR-*`).
  - [`plugins/flow-spec-check/rules/AGENTS.md`](../../plugins/flow-spec-check/rules/AGENTS.md) (**Execution Floor Guard**: no suppressions, skipped tests, weakened assertions, or unverified pass claims).
  - [`plugins/flow-research-resolve/rules/AGENTS.md`](../../plugins/flow-research-resolve/rules/AGENTS.md) (**Plan Approval Gate**: reviewable `implementation_plan.md` + `Approve` gate before writing/editing repository test code in Mode 2).
  - [`plugins/flow-debug/skills/flow-debug/SKILL.md`](../../plugins/flow-debug/skills/flow-debug/SKILL.md) and [`cold-paths.md`](../../plugins/flow-debug/skills/flow-debug/references/cold-paths.md) (bounded live-probe conventions and structured failure hand-offs).
  - [`plugins/flow-security-audit/skills/flow-security-audit/SKILL.md`](../../plugins/flow-security-audit/skills/flow-security-audit/SKILL.md) (adversarial security/IDOR/Firestore rules red-teaming stays in `/flow-security-audit`, distinct from `/flow-qa`'s functional permission UX checks).
- **Key Terminology**:
  - **Test Oracle**: The authoritative source defining what *should* happen (expected "Pass" result), ranked strictly so buggy code is never mistaken for intended behavior.
  - **User Journey**: A complete testable flow combining **Starting State (Preconditions & Synthetic Data)** → **Multi-Screen Navigation Path (`SCR-xxx`)** → **Expected UI, Console & Data Assertions**.
  - **Overlay (`skills/flow-qa/references/*-overlay.md`)**: An on-demand, stack-specific Markdown guide loaded only when that stack is detected in the target workspace, keeping `SKILL.md` lean.
  - **Conversation Artifact**: A user-facing Markdown report stored in Antigravity's conversation artifact directory (`<appDataDir>/brain/<conversation-id>/`), keeping the target project repository clean by default.
  - **QA Profile (`docs/QA_PROFILE.md`)**: Optional, non-secret project file recording custom test ports, startup commands, seed snapshot paths, and synthetic test account identifiers when auto-detection alone is insufficient.

### System / Workflow Diagrams
```mermaid
flowchart LR
    Start(["User invokes /flow-qa"]) --> Intake["1. 3-Tier Source-of-Truth Intake\n(Spec / Checklist / Diff + PROJECT_MAP)"]
    Intake --> Env["2. Env, DB-Binding & Safety Gate\n(Verify Non-Prod Backend; Block Prod)"]
    Env --> Preview["3. Plain-English Journey & Data Preview\n(Path, Synthetic Data, Deps, Auto vs. Human)"]
    Preview -->|"User confirms"| Run{"4. Mode Execution"}
    Run -->|"Mode 1: Live"| M1["Live Checklist QA\n(Browser / Emulator + Bounded Logs)"]
    Run -->|"Mode 2: Scripted"| M2["Non-Interactive E2E Suite\n(Plan Gate -> Playwright / Maestro / Flutter)"]
    Run -->|"Mode 3: Visual"| M3["Visual & Viewport Sweep\n(SCR-xxx Desktop + Mobile)"]
    M1 --> Human{"Human Step?"}
    M3 --> Human
    Human -->|"Yes (Passkey/2FA/CAPTCHA)"| Pause["Pause for User Action,\nthen Resume Session"]
    Pause --> Report["5. Redacted Evidence QA Report\n(Pass / Flaky / Fail / Blocked / Human)"]
    Human -->|"No"| Report
    M2 --> Triage{"Failure?"}
    Triage -->|"App Bug"| Report
    Triage -->|"Script Bug"| FixScript["Fix Test Script & Re-run"]
    Triage -->|"Pass"| Report
    Report -.->|"App Failures"| Debug["Hand off to /flow-debug"]
```

---

## 3. Functional Requirements

- **`QA-REQ-01` — Standalone `/flow-qa` Plugin Bundle, Suite Sync & Zero Always-On Rules**
  - **Description**: Package `/flow-qa` as a standalone native Antigravity plugin under `plugins/flow-qa/` following all `Gemini-Skills` manifest and hygiene conventions, and register it across suite documentation.
  - **Acceptance Criteria**:
    - Contains `plugins/flow-qa/plugin.json` using only supported top-level keys (`name`, `displayName`, `version`, `description`, `logo`, `suggestedPrompts`), plus `README.md`, `assets/logo.svg`, `skills/flow-qa/SKILL.md`, and on-demand reference files under `skills/flow-qa/references/`.
    - Contains zero files under `plugins/flow-qa/rules/` (no always-on global rules).
    - Auto-discovers and deploys cleanly via `powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PushToGlobal` (and `PullFromGlobal`) with zero script errors.
    - Registers `/flow-qa` and its spec in root [`README.md`](../../README.md), [`docs/PROJECT_MAP.md`](../PROJECT_MAP.md), and [`docs/flow-skills-modes-flowchart.svg`](../flow-skills-modes-flowchart.svg) (plus `.png` export) upon implementation.

- **`QA-REQ-02` — Three QA Operating Modes & Unambiguous Routing**
  - **Description**: Support three distinct, clearly routed QA modes in a single `/flow-qa` command so users can run immediate post-refactor walkthroughs, build/run repeatable regression suites, or sweep visual screen health.
  - **Acceptance Criteria**:
    - **Mode 1 — Live Checklist QA**: Drives the live running app step-by-step from a refactor plan, QA checklist, spec, or chat prompt; verifies UI behavior, bounded console/network logs, and backend/emulator state. Also handles journeys containing un-mockable live human gates.
    - **Mode 2 — Repeatable E2E Suite**: Creates, updates, and executes non-interactive coded test scripts (e.g., Playwright, Maestro, Flutter `integration_test`) using controlled test/emulator auth or virtualized authenticators; obeys the Plan Approval Gate before writing or editing test files, and triages failures into *application defect* (report for `/flow-debug`) vs. *test-script selector/timing bug* (fix script and re-verify).
    - **Mode 3 — Visual & Viewport Smoke Sweep**: Walks mapped screens (`docs/PROJECT_MAP.md` `SCR-001`+ or discovered routes) across desktop (`1280×800`) and mobile (`390×844`) viewports checking layout, observable loading/empty/error states, and zero uncaught runtime/console errors.
    - Routes requests deterministically: explicit keywords or checklist/refactor prompts route to Mode 1; requests mentioning "Playwright", "Maestro", "integration_test", "E2E suite", or "regression script" route to Mode 2; requests mentioning "visual", "viewport", "layout", or "smoke sweep" route to Mode 3; when intent matches multiple or zero triggers, asks a single `ask_question` card listing the 3 modes.

- **`QA-REQ-03` — 3-Tier Source-of-Truth Hierarchy & Journey-Based Test Plan Preview**
  - **Description**: Bridge code changes to multi-screen user journeys and prevent testing bugs as expected behavior by enforcing a ranked Test Oracle hierarchy and requiring a plain-English pre-run preview.
  - **Acceptance Criteria**:
    - Ranks expected behavior strictly in three tiers:
      1. **Tier 1 (Authoritative)**: Target project `docs/specs/*-requirements.md` Acceptance Criteria (primary source for First Builds and spec-backed features) and explicit user/refactor QA checklists.
      2. **Tier 2 (Change-Scoped)**: Refactor or implementation plan verification steps combined with existing specs and affected screens (`SCR-xxx`) to verify new behavior and regression safety.
      3. **Tier 3 (Code-Inferred Draft)**: When neither specs nor checklists exist, infers journeys and expected results from `docs/PROJECT_MAP.md` / routes / code as a **draft only** and requires explicit user confirmation/edits before treating those expectations as truth.
    - Translates changed components/features into end-to-end **User Journeys**; allows direct deep-link URL shortcuts only after click-through navigation reachability to that screen has been verified at least once **within the current QA run**.
    - Always presents a **Journey Plan Preview** table containing exact columns (`Journey ID | REQ-* Link | Preconditions & Synthetic Data | Navigation Path (SCR-xxx) | Expected Result | Auto vs. Human | Dependencies`) and waits for explicit user confirmation (with an option to adjust journeys or test data) before running live actions or writing E2E scripts.

- **`QA-REQ-04` — Smart Environment Detection, Health Checks, Process Ownership & Optional `docs/QA_PROFILE.md`**
  - **Description**: Minimize repetitive configuration by auto-detecting local test environments, verifying health, managing only agent-started processes safely, and persisting custom setup only when genuinely needed.
  - **Acceptance Criteria**:
    - Auto-detects dev servers, ports, emulator configs, and test runners by checking known project manifests (`docs/PROJECT_MAP.md`, `package.json`, `firebase.json`, `.firebaserc`, `playwright.config.*`, `pubspec.yaml`, `.maestro/`, `pyproject.toml`, `pytest.ini`, and `.env.example` / `.env.local`).
    - Verifies service health via HTTP `2xx`/`3xx` response on the app URL or listening TCP port within a bounded startup timeout (`<= 60s`); reuses healthy pre-existing servers/emulators, or offers to start stopped ones (stopping with an actionable diagnostic if required tooling is missing or fails to boot).
    - Tracks process ownership: shuts down or cleans up **only** servers/emulators started by `/flow-qa` on run completion, crash, or user cancellation—never killing pre-existing user processes, and surfacing port conflicts clearly.
    - Supports reusable saved emulator seed snapshots and project seed scripts.
    - Creates/updates a non-secret `docs/QA_PROFILE.md` **only** when at least one required setting (custom start command, non-default port, seed snapshot path, or synthetic test account mapping) cannot be auto-detected from existing project files.

- **`QA-REQ-05` — Strict Environment Safety Boundary & Backend Binding Check**
  - **Description**: Protect real users and live data by verifying both frontend and backend/database bindings before execution and enforcing a hard block on production.
  - **Acceptance Criteria**:
    - Enforces a **hard block** prohibiting automated QA runs (writes, auth attempts, or automated sweeps) against production URLs or production databases.
    - Before allowing local execution (`localhost`, `127.0.0.1`), inspects active backend/database bindings (`.env*`, `firebase.json`/SDK config, emulator ports, API base URLs) to confirm write-capable targets resolve to local emulators or a verified test/staging project—never silently mutating a production DB from a local frontend.
    - Requires explicit user confirmation of both the hosted target URL and non-production database isolation before running any automated checks against a non-local staging/test URL; halts if isolation cannot be confirmed.

- **`QA-REQ-06` — Web & Browser/Playwright Overlay (`references/web-playwright-overlay.md`)**
  - **Description**: Provide on-demand Web QA execution instructions covering interactive browser walkthroughs and deterministic Playwright test suites.
  - **Acceptance Criteria**:
    - Loaded only when web targets are detected (`package.json` web framework, `index.html`, `playwright.config.*`, or a web localhost/staging URL).
    - Covers Antigravity's built-in `browser` subagent for Modes 1 & 3 (interactive flows, forms, desktop `1280×800` + mobile `390×844` viewport sweeps, bounded browser console & failed network request inspection, screenshot evidence).
    - Covers Playwright for Mode 2 (repeatable E2E scripts, isolated multi-user browser contexts for User A vs. User B permission testing, and Chromium Virtual WebAuthn Authenticator where passkeys are tested deterministically).
    - Explicitly covers all four check categories: UI flows/forms, auth & multi-user isolation, console/network health, and desktop + mobile visual/UI states (loading, empty, error, and offline/retry recovery where applicable).

- **`QA-REQ-07` — Firebase & Firestore Emulator Overlay (`references/firebase-emulator-overlay.md`)**
  - **Description**: Provide on-demand guidance for testing Firebase Auth and Cloud Firestore apps against local Firebase Emulators.
  - **Acceptance Criteria**:
    - Loaded only when Firebase/Firestore is detected (`firebase.json`, `.firebaserc`, or `firebase` / `firebase_core` / `cloud_firestore` dependency).
    - Documents automated **Phone + Verification Code** sign-in via the local Firebase Auth Emulator verification-codes endpoint/logs (zero real SMS cost or manual code entry).
    - Documents direct Firestore Emulator document/state verification and functional multi-user UX checks (User A vs. User B), explicitly distinguishing **expected negative denials** (a pass when unauthorized reads/writes are blocked cleanly by UI/rules) from **unexpected uncaught `permission-denied` errors** (a fail), while leaving full red-team rules auditing to `/flow-security-audit`.
    - Documents snapshot export/import and clean state reset between QA runs and per-journey isolation.

- **`QA-REQ-08` — Mobile Overlay: Maestro & Flutter `integration_test` (`references/mobile-flutter-overlay.md`)**
  - **Description**: Provide on-demand guidance for automating QA on mobile applications (Flutter, Android, iOS) in v1.
  - **Acceptance Criteria**:
    - Loaded only when mobile targets (`pubspec.yaml` with `flutter`, `android/`, or `ios/` directories) are detected.
    - Detects available local emulators/simulators/devices and emits an explicit diagnostic when host OS or tooling prevents execution (e.g., `"iOS Simulator requires macOS; running Android Emulator locally on Windows while authoring cross-platform Maestro/Flutter tests"` or missing `maestro`/`flutter`/`adb`).
    - Supports both **Maestro** (human-readable cross-platform YAML UI flows) and **Flutter `integration_test`** (deep Dart/widget/state tests).
    - Documents screenshot capture and **bounded non-streaming log capture** (e.g., `adb logcat -d -t 80 *:W` with `<= 5s` timeout, matching `/flow-debug` conventions—never unbounded `adb logcat`).

- **`QA-REQ-09` — Clean Human-in-the-Loop Checkpoints (Mode 1 & Mode 3)**
  - **Description**: Handle interactive steps that cannot or must not be automated without failing noisily or violating security boundaries.
  - **Acceptance Criteria**:
    - Identifies human-required steps during Journey Plan Preview (native OS passkey/biometric dialogs in live browser, real 2FA/SMS on staging, OAuth consent, real payment pages, CAPTCHAs, physical hardware sensors) and routes them to Mode 1/3 interactive sessions rather than batch Mode 2 scripts.
    - Pauses with exact step instructions and waits for explicit user resume confirmation (via `ask_question` or chat reply confirming completion, failure, or skip) before resuming the same open session.
    - Records completed human steps as `Human-Verified`; if the user reports a failure or skips the step, records `Human-Failed` or `Skipped` and cascades `Blocked (upstream failure)` to dependent journeys.

- **`QA-REQ-10` — Per-Journey Isolation, Continue-on-Failure, Redacted Evidence & QA Report (`references/qa-report-template.md`)**
  - **Description**: Maximize actionable findings per QA run while preventing cross-journey state pollution and delivering sanitized, reproducible proof.
  - **Acceptance Criteria**:
    - Enforces **per-journey state isolation** (distinct disposable synthetic accounts/records per journey, or per-journey emulator snapshot reset) so an earlier failure does not corrupt subsequent independent journeys.
    - On journey failure, continues remaining **independent** journeys while marking **dependent** journeys (per the Journey Plan `Dependencies` column) as `Blocked (upstream failure)`; on mid-run user cancellation, cleans up agent-started processes/synthetic state and writes partial results collected so far.
    - Captures applicable proof per check (command exit code, assertion outcome, screenshot for UI/visual checks, and redacted console/network/emulator error snippets for failures), capping Mode 3 sweeps at `<= 15` screens per batch (prompting before continuing large apps) to prevent context/disk bloat.
    - Outputs a **`qa-report.md`** conversation artifact with required sections (`Run Summary`, `Journey Results Table`, `Failure & Debug Hand-Off Blocks`, `Blocked / Skipped / Human Steps`), target-project `REQ-*` traceability links, and statuses (`Pass`, `Pass (Flaky / Retried)`, `Fail`, `Blocked`, `Human-Verified`, `Human-Failed`, `Skipped`), plus an optional prompt to export a copy to `<workspace>/docs/qa/`.
    - Formats every `Fail` entry with exact repro steps, observed vs. expected behavior, sanitized evidence paths, and suspected screen/module (`SCR-xxx`) ready for `/flow-debug`.

- **`QA-REQ-11` — Stack-Agnostic Core & Non-Overlay Fallback**
  - **Description**: Ensure `/flow-qa` works cleanly across future tech stacks beyond v1 overlays.
  - **Acceptance Criteria**:
    - Core `SKILL.md` workflow (intake, safety gate, journey preview, human checkpoints, continue-on-failure, evidence report) contains zero hardcoded dependencies on Firebase, Playwright, or Flutter.
    - When invoked on a project without a matching v1 overlay (e.g., Supabase/Postgres, Python API/CLI, Next.js without Firebase, Electron desktop), `/flow-qa` auto-detects the project's native test runner/CLI/HTTP endpoints, runs the core workflow and Journey Plan Preview, and records command exit codes, HTTP/API responses, and bounded logs into `qa-report.md`.
    - Lists available overlays as conditional references in `SKILL.md` (matching sibling skills) so additional stack overlays can be added as standalone files in `references/` without changing core workflow steps.

- **`QA-REQ-12` — Synthetic Test Data Seeding, On-the-Fly Fixtures & Pre-Run Data Preview**
  - **Description**: Provide a repeatable, privacy-safe way to supply domain test records (such as volunteer rosters, roles, and edge-case records) during QA runs.
  - **Acceptance Criteria**:
    - Supports three test data strategies in priority order: (1) reusing an existing project seed script or emulator snapshot, (2) generating synthetic seed fixtures matching the app's schema (`QA_SYNTH_*` prefixes and `555-01xx` synthetic phone numbers) for baseline state, and (3) creating `QA_SYNTH_*`-labeled synthetic records on-the-fly during a test with deterministic teardown/cleanup on both pass and fail/cancel.
    - Explicitly lists **Preconditions & Synthetic Data** and seeding/cleanup strategy inside the pre-run **Journey Plan Preview** so the user can review or adjust edge-case scenarios before execution.
    - If realistic edge-case shapes derived from real records are ever needed, requires running a local PII scrubber to replace all real names, phones, emails, and identifiers before emulator import—never raw production PII.

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`QA-NFR-01` — Report-Only Boundary on Application Source Code**
  - **Description**: Prevent unapproved code edits or masked regressions during QA runs.
  - **Acceptance Criteria**: Modes 1 and 3 never modify application source code; Mode 2 modifies or creates test files, fixtures, and seed scripts only (subject to the Plan Approval Gate). Application defects are handed off to `/flow-debug` or `/flow-research-resolve`.

- **`QA-NFR-02` — Zero-Secret, Zero-PII & Evidence Redaction Hygiene**
  - **Description**: Protect user privacy and credentials across QA profiles, fixtures, test scripts, captured logs, screenshots, and reports.
  - **Acceptance Criteria**: No real passwords, real personal phone numbers/emails, production API keys, private tokens, or unredacted real user PII are ever written into `docs/QA_PROFILE.md`, test scripts, seed files, or QA reports. All captured console/network/emulator logs and verification-code outputs are scrubbed/redacted for bearer tokens, cookies, API keys, and PII and treated as untrusted data before writing `qa-report.md` or exporting to `docs/qa/`.

- **`QA-NFR-03` — Anti-Flake Transparency, Bounded Timeouts & Execution Floor Guard Alignment**
  - **Description**: Ensure QA results are honest, deterministic, and aligned with `/flow-spec-check`'s Execution Floor Guard.
  - **Acceptance Criteria**: Enforces explicit per-step timeouts (e.g., `<= 30s` per UI step, `<= 60s` service startup). Allows at most 1 retry **only** for Mode 1/3 startup or initial render readiness timeouts (never for assertion, logic, or permission failures), labeling retried passes `Pass (Flaky / Retried)`; Mode 2 coded suites run fail-fast without masking retries. Never weakens assertions, skips failing tests, or swallows console/permission errors to reach green.

- **`QA-NFR-04` — Low-Token Modular Overlay Loading & Read Discipline**
  - **Description**: Keep invocation fast and token-efficient across the `/flow-*` suite.
  - **Acceptance Criteria**: Core `SKILL.md` is `<= 160` lines; stack overlays and the report template under `references/` are loaded strictly on demand for the active project stack; zero always-on rule files are added.

- **`QA-NFR-05` — Non-Bypass Safety & Access-Control Compliance**
  - **Description**: Uphold platform security and access-control boundaries during all automated browser, API, and device testing.
  - **Acceptance Criteria**: Never attempts to solve or bypass CAPTCHAs, anti-bot challenges, authentication checks, or payment gates; always surfaces them cleanly as Human-in-the-Loop checkpoints.

---

## 5. Domain Knowledge, External Data Sources & References
- No paid external APIs or third-party datasets required. Supported local tooling (Antigravity built-in `browser` subagent, Playwright, Firebase Emulator Suite, Maestro, Flutter `integration_test`) consists of built-in or free/open-source developer tools.

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale |
| :--- | :--- | :--- |
| Plugin Scope & Name | Reusable `/flow-qa` plugin in `Gemini-Skills` | Addresses post-refactor QA immediately while scaling to First Builds and future apps across stacks. |
| Automation Engine | Hybrid (Live walkthroughs + Repeatable E2E scripts) | Live checks deliver instant value on new refactor checklists and handle live human gates; coded suites give fast, consistent regression checks over time. |
| Architecture & Stacks | Stack-agnostic core + lazy v1 overlays (Web/Playwright, Firebase Emulators, Mobile/Maestro+Flutter) | Supports today's Web+Firestore and Mobile workflows with zero bloat while welcoming any future stack via drop-in overlays. |
| Test Oracle & Journeys | 3-Tier Source of Truth + Plain-English Journey & Data Preview | Bridges diffs to multi-screen paths, avoids asserting buggy code as truth, and lets users validate prerequisites before execution. |
| Test Data & Privacy | Synthetic seeding (`QA_SYNTH_*`) / snapshots / on-the-fly fixtures + Zero-PII & log redaction | Supplies realistic domain records cleanly and repeatably without risking real people's private data or leaking tokens in evidence. |
| Environment Safety | Local (verified non-prod DB bindings) + explicitly confirmed Staging URLs (Production hard block) | Prevents local frontends from mutating live production DBs while supporting staging verification when explicitly confirmed. |
| Env Startup & Config | Smart detect (reuse running, offer to start, track ownership) + optional `docs/QA_PROFILE.md` | Keeps repos clean by default while remembering custom setups only when needed. |
| Failure Handling & Reports | Per-journey isolation, continue independent tests, cascade `Blocked`, redacted `qa-report.md` ready for `/flow-debug` | Prevents cross-journey pollution, maximizes defects surfaced per run, and hands exact repro evidence directly to debugging. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None

### Unconfirmed Assumptions
- None

### Pending Research
- None

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-11 | `v1.0` | Initial specification created via `/flow-discuss-design` for the `/flow-qa` automated QA plugin. |
| 2026-12-11 | `v1.1` | Applied all Mode 1 Goldfish Stress-Test Must-Fix revisions (`SC-01`–`SC-06`): DB-binding check & strict prod block, Mode 1 vs. Mode 2 human-gate segmentation & failure triage, log/evidence redaction & `/flow-debug`/`/flow-security-audit` boundaries, per-journey isolation & process ownership, self-contained terminology & suite doc deliverables in `QA-REQ-01`, and testable thresholds/batching caps. |
