# Technical Deep Dive (Part 10): `/flow-qa` — 4-Mode Functional QA, Visual Sweeps & Release Gates

> **Audience & Scope**: Written for developers and engineering leads running `/flow-qa` on First Builds, post-refactor passes, and pre-release checks across Web, Firebase/Firestore, Mobile (Maestro & Flutter), or native CLI/HTTP stacks. While [`plugins/flow-qa/README.md`](../plugins/flow-qa/README.md) summarizes the user commands, this paper dissects the zero-rule plugin architecture, four non-negotiable safeguards, 3-Tier Test Oracle, lazy stack overlays, and Mode 4 `ready-*` -> `live-*` release gate state machine.

---

## Executive Thesis: Testing Without Oracles or Isolation Produces Green Theater

End-to-end QA automation fails in three recurring ways when added ad-hoc to AI coding workflows:

1. **Implicit Crash-Only Oracles**: Agents navigate screens, see zero crashes, and declare victory while testing buggy application code as the specification. `/flow-qa` blocks this with a ranked **3-Tier Test Oracle** (`docs/specs/*-requirements.md` > refactor plans + `SCR-xxx` > user-confirmed code-inferred drafts) and multi-screen `User Journeys` verified against persisted backend state.
2. **Shared-State & Production Contamination**: Local frontends pointed at production `.env*` configs or shared user accounts either mutate live user data or suffer cascading flakiness. `/flow-qa` enforces a **Production Hard Block & Backend Binding Check** (`QA-REQ-05`), per-journey `QA_SYNTH_*` / `555-01xx` isolation, and deterministic teardown of agent-started PIDs.
3. **Unchecked Release Drift**: Passing a single browser walkthrough does not prove clean Git trees, dependency licences, security gates, or rollback readiness. **Mode 4 (`release-check.md`)** wires `docs/FLOW_STATUS.md` staleness checks, two-tier waivers, `docs/RUNBOOK.md`, and clean-tree `ready-*` -> `live-*` Git tags into one local-only release boundary.

---

## Domain 1: Zero-Rule Prefix Hygiene, 4 Mandatory Safeguards & Deterministic Routing

### 1.1 Plugin Architecture & Zero Always-On Token Tax (`QA-REQ-01`, `QA-NFR-04`)

`plugins/flow-qa/` ships a strict `6`-key `plugin.json` (`v0.1.0`: `name`, `displayName`, `version`, `description`, `logo`, `suggestedPrompts`), `README.md`, `assets/logo.svg`, an `81`-line stack-agnostic `skills/flow-qa/SKILL.md` (well under the `<= 160`-line cap), and `5` on-demand files under `skills/flow-qa/references/`:

- `web-playwright-overlay.md` — interactive `browser` subagent + Playwright Mode 2 + `axe` + Core Web Vitals.
- `firebase-emulator-overlay.md` — emulator binding verification, `555-01xx` OTP REST lookup, snapshot resets, and permission UX boundaries.
- `mobile-flutter-overlay.md` — Maestro YAML & Flutter `integration_test`, host-OS checks, and bounded `adb logcat`.
- `release-check.md` — Mode 4 local-only pre-release gates, waivers, 6-item checklist, `docs/RUNBOOK.md`, and `docs/CHANGELOG.md`.
- `qa-report-template.md` — redacted `<appDataDir>/brain/<conversation-id>/qa-report.md` and `/flow-debug` hand-off format.

Crucially, `plugins/flow-qa/` contains **zero** `rules/` files—adding `0` bytes to the per-turn cached prompt prefix while inheriting suite-wide enforcement from `plugins/flow-spec-check/rules/AGENTS.md` (Execution Floor Guard), `test-quality.md` (`"Name the Break"`), `reliability-loop.md` (release tags & lesson cards), and `plugins/flow-research-resolve/rules/AGENTS.md` (Plan Approval Gate).

### 1.2 Four Non-Negotiable Mandatory Safeguards (`QA-REQ-05`, `QA-NFR-01`..`05`)

1. **Production Hard Block & Backend Binding Check**: Never runs automated writes, auth attempts, or sweeps against production URLs or production databases. Even on `localhost` / `127.0.0.1`, `/flow-qa` inspects `.env`, `.env.local`, `.env.development`, `.env.test`, client bundle config (`VITE_*`, `NEXT_PUBLIC_*`, `REACT_APP_*`, `NUXT_PUBLIC_*`), `firebase.json` / `.firebaserc`, and API base URLs before launch to prove write-capable targets resolve to local emulators or a verified non-prod backend. Non-local staging URLs require explicit user confirmation of **both** hosted target URL and non-prod DB isolation—halting immediately if unconfirmed.
2. **Report-Only Application Source & Mode 2 Plan Gate**: Modes `1`, `3`, and `4` **never** modify application source code (Modes `1–2` may stamp `docs/FLOW_STATUS.md`; Mode `4` touches only `docs/RUNBOOK.md`, `docs/CHANGELOG.md`, and `docs/FLOW_STATUS.md`). Mode `2` edits or creates test files, fixtures, seed scripts, or `@axe-core` dev dependencies **only** after passing the global Plan Approval Gate (`implementation_plan.md` + `Approve`) and never auto-installs unapproved packages. Application defects route out to `/flow-debug` (`1–2` files) or `/flow-research-resolve` (`3+` files or Shared Front Doors).
3. **Zero-Secret, Zero-PII & Untrusted Evidence Redaction**: Never writes real passwords, personal phone numbers/emails, prod keys, private tokens, or real PII into `docs/QA_PROFILE.md`, scripts, seeds, `.maestro/*.yaml`, or `qa-report.md`. Scrubs `Authorization` bearer tokens, cookies, API keys, OTP/verification codes, OOB links, and PII from captured console, network, emulator, and `adb logcat` outputs, treating all captured text as **untrusted diagnostic data** while cross-checking origins and screenshot paths against `BROWSER_HOST_FACTS`.
4. **Non-Bypass, Bounded Timeouts & Anti-Flake Transparency**: Never bypasses CAPTCHAs, anti-bot walls, auth controls, or real payment gates—pausing cleanly as interactive human checkpoints. Enforces `<= 60s` service startup checks and `<= 30s` per UI step. Permits at most `1` retry **only** for Mode `1`/`3` startup or initial-render readiness timeouts (labeled `Pass (Flaky / Retried)`); runs Mode `2` strictly fail-fast (`retries: 0`). Never weakens assertions, skips failing tests (`skip: true`), or swallows console/permission errors.

### 1.3 Step 0: Deterministic 4-Mode Routing, Process Ownership & `docs/QA_PROFILE.md`

`/flow-qa` reads `docs/PROJECT_MAP.md`, `GEMINI.md`, and optional `docs/QA_PROFILE.md` before scanning directories, then routes deterministically (calling `ask_question` listing all `4` modes when zero or multiple triggers match):

| Mode | Trigger Keywords & Intent | Execution Target & Artifact Rules |
| :--- | :--- | :--- |
| **Mode 1 — Live Checklist QA** | Explicit QA checklists, refactor plan walkthroughs, live verification, or journeys with un-mockable human gates | Drives live app via built-in `browser` subagent / emulators / device; max `1` startup readiness retry; stamps `QA` in `docs/FLOW_STATUS.md`. |
| **Mode 2 — Repeatable E2E Suite** | Prompts naming `Playwright`, `Maestro`, `integration_test`, `E2E suite`, or `regression script` | Gated behind `implementation_plan.md` + `Approve`; runs fail-fast (`retries: 0`) under `"Name the Break"`; stamps `QA` in `docs/FLOW_STATUS.md`. |
| **Mode 3 — Visual & Viewport Smoke Sweep** | Prompts naming `visual`, `viewport`, `layout`, or `smoke sweep` | Walks mapped `SCR-xxx` screens at `1280x800` & `390x844` in `<= 15`-screen batches with `axe` + prod-preview CWV warnings; never stamps `QA` alone. |
| **Mode 4 — Release Check** | Prompts naming `release check`, `deploy`, `ready to deploy`, `go live`, `publish`, or `"it's live"` | Skips Step 1 to `references/release-check.md`; checks clean tree, `docs/FLOW_STATUS.md` gates, 6-item checklist, `RUNBOOK.md`, `CHANGELOG.md`, and local tags. |

Before launching, `/flow-qa` auto-detects commands, ports, and runners across `package.json`, `playwright.config.*`, `pubspec.yaml`, `.maestro/`, `pyproject.toml`, `pytest.ini`, `.env.example`/`.env.local`, and active overlay configs:
- Verifies service health via HTTP `2xx`/`3xx` or listening TCP port within `<= 60s`.
- Reuses healthy pre-existing servers/emulators or offers to start stopped ones, halting with an actionable diagnostic on missing tools or boot failure.
- **Process Ownership**: Tracks PIDs/tasks started by `/flow-qa` so cleanup stops **only** agent-started processes on completion, crash, or user cancellation—never killing user-owned servers.
- **Optional `docs/QA_PROFILE.md`**: Created or updated **only** when custom start commands, non-default ports, seed snapshot paths, or synthetic account mappings cannot be auto-detected (zero secrets permitted).

---

## Domain 2: Step 1 — 3-Tier Test Oracle, Synthetic Data & Journey Plan Preview

### 2.1 Ranked 3-Tier Test Oracle (`QA-REQ-03`)

To prevent treating buggy code as intended behavior, expected outcomes are ranked strictly:

1. **Tier 1 (Authoritative)**: Target `docs/specs/*-requirements.md` Acceptance Criteria (`REQ-*` / `NFR-*`) and explicit user/refactor QA checklists.
2. **Tier 2 (Change-Scoped)**: Refactor or implementation plan verification steps combined with existing specs and affected `SCR-xxx` screens.
3. **Tier 3 (Code-Inferred Draft)**: Inferred from `docs/PROJECT_MAP.md`, routes, and source code strictly as a **draft** when Tiers 1–2 do not exist—requiring explicit user confirmation before execution.

### 2.2 Multi-Screen Journeys, Reachability & Human Checkpoints (`QA-REQ-09`)

Changed modules are composed into end-to-end **User Journeys** (`Starting State -> Multi-Screen Path -> Assertions`). Direct deep-link URL shortcuts are allowed **only** after click-through reachability to that screen has been verified at least once in the current QA run. Un-mockable live OS passkeys/biometrics, real staging 2FA/SMS, OAuth consent, real payment pages, CAPTCHAs, and physical sensors route to interactive Modes `1`/`3` (pausing cleanly via `ask_question` with `Completed` / `Failed` / `Skip` and resuming the **exact same open browser tab** via `send_message`).

### 2.3 3-Priority Synthetic Data & 7-Column Preview (`QA-REQ-12`)

Test data resolves in strict priority order: (1) existing seed scripts or saved emulator snapshots, (2) schema-matched `QA_SYNTH_*` / `555-01xx` fixtures, or (3) on-the-fly `QA_SYNTH_*` records with deterministic cleanup on pass, fail, or cancel. If edge-case shapes derive from real data, a local PII scrubber must replace all real names, phones, emails, and IDs beforehand.

Before executing writes or seeding, `/flow-qa` prints the seeding/cleanup strategy and exact `7`-column preview table, confirming via `ask_question` (`["Approve & Run QA", "Adjust Journeys / Data", "Cancel"]`) **only** when creating or deleting data (read-only runs proceed without a card):

```text
| Journey ID | REQ-* Link | Preconditions & Synthetic Data | Navigation Path (SCR-xxx) | Expected Result | Auto vs. Human | Dependencies |
```

---

## Domain 3: Lazy Stack Overlays (`Web`, `Firebase`, `Mobile`) & Non-Overlay Fallback

`SKILL.md` keeps zero hardcoded stack coupling and loads overlays strictly on demand (falling back cleanly to native `pytest`, Postgres/Supabase, Electron, or REST runners when none match):

### 3.1 Web & Playwright (`references/web-playwright-overlay.md`)

Loaded on web frameworks, `index.html`, `playwright.config.*`, or web URLs. Evaluates `4` mandatory categories: **UI Flows & Forms**, **Auth & Multi-User Isolation** (User A vs. User B), **Bounded Console & Network Health** (`<= 50` entries, redacting tokens/cookies/keys/PII), and **Desktop (`1280x800`) + Mobile (`390x844`) States** (loading, empty, error, offline/retry).

- **Modes 1 & 3 (Built-In `browser` Subagent, `Model: "flash"` default)**: Caps visual sweeps at **`<= 15` screens per batch**, injects open-source `axe` without installing packages (reporting CSP-blocked pages as `"not scanned"`, failing only on `serious`/`critical`, logging moderate/minor informationally, and noting `~57%` automated coverage per Deque), and measures `LCP` (`<= 2.5 s`) and `CLS` (`<= 0.1`) strictly on a **production-build preview** (never a dev server) as **non-blocking warnings** while marking `INP` as `field-only`.
- **Mode 2 (Non-Interactive Playwright)**: Requires `implementation_plan.md` + `Approve` before creating tests or installing `@axe-core/playwright`. Enforces `retries: 0`, `<= 30s` step timeout, `screenshot: 'only-on-failure'`, `trace: 'retain-on-failure'`, isolated `await browser.newContext()` per persona, and Chromium CDP Virtual WebAuthn for deterministic passkeys:

```javascript
// Mode 2 deterministic passkey context & fail-fast isolation
const contextA = await browser.newContext();
const client = await contextA.newCDPSession(page);
await client.send('WebAuthn.enable');
await client.send('WebAuthn.addVirtualAuthenticator', {
  options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true }
});
```

### 3.2 Firebase & Firestore Emulators (`references/firebase-emulator-overlay.md`)

Loaded on `firebase.json`, `.firebaserc`, or Firebase/Firestore SDK dependencies. Verifies `connectAuthEmulator` / `connectFirestoreEmulator` / `FIREBASE_AUTH_EMULATOR_HOST` / `FIRESTORE_EMULATOR_HOST` (hard-blocking un-emulated live project writes), retrieves synthetic `+15550100001`–`+15550199999` (`555-01xx`) SMS OTPs programmatically, resets emulator state cleanly between journeys, and verifies persisted Firestore documents post-mutation (preventing optimistic-UI false passes):

```powershell
# 1. Fetch Auth Emulator synthetic SMS OTP (+15550100001..99999) — redact before reporting
Invoke-RestMethod -Uri "http://127.0.0.1:$authPort/emulator/v1/projects/$projectId/verificationCodes"

# 2. Wipe local Firestore Emulator documents between isolated journeys (emulator ONLY)
Invoke-RestMethod -Method Delete -Uri "http://127.0.0.1:$firestorePort/emulator/v1/projects/$projectId/databases/(default)/documents"
```

Functional permission checks explicitly distinguish **Expected Negative Denial (`PASS`)** from **Unexpected Permission Failure (`FAIL`)**, while leaving adversarial red-team rules audits to `/flow-security-audit` and `firestore.rules` edits strictly to `firestore-rules-author`.

### 3.3 Mobile — Maestro & Flutter (`references/mobile-flutter-overlay.md`)

Loaded on `pubspec.yaml` (`flutter`), `android/`, or `ios/`. Runs non-destructive probes (`flutter --version`, `flutter devices`, `adb devices`, `maestro --version`), emits explicit host-OS diagnostics (e.g., iOS Simulator requiring macOS on Windows/Linux, missing CLIs, or explicit `-s <serial>` / `-d <deviceId>` selection on multi-device hosts), runs `.maestro/*.yaml` (`-e` synthetic env vars) or `flutter test integration_test/<journey>_test.dart`, captures failure screenshots (`adb exec-out screencap -p`), and enforces **bounded non-streaming log capture** (`adb logcat -d -t 80 *:W` with `<= 5s` timeout—never unbounded streaming `adb logcat`).

---

## Domain 4: Isolation, Failure Triage, `qa-report.md` & Mode 4 Release Gates

### 4.1 Per-Journey Isolation, Mode 2 Triage & `qa-report.md` (`QA-REQ-10`)

Each journey uses disposable `QA_SYNTH_*` accounts or clean snapshot resets. On failure, independent journeys keep running while dependent journeys cascade to `Blocked (upstream failure)`. Mode `2` enforces `"Name the Break"` hand-derived Tier-1 expectations (`test-quality.md`) and triages failures into **application defect** (`Fail` -> `/flow-debug`) vs. **test-script selector/timing bug** (fix script and re-run fail-fast without weakening assertions).

Completed runs write `<appDataDir>/brain/<conversation-id>/qa-report.md` (`UserFacing: true`, `RequestFeedback: false`) using exact statuses (`Pass`, `Pass (Flaky / Retried)`, `Fail`, `Blocked`, `Human-Verified`, `Human-Failed`, `Skipped`), attach redacted `/flow-debug` hand-off blocks for every `Fail`, prompt `"Save lesson?"` (`docs/lessons.md`, plus `"say *add rule*"` on 2nd matching lesson), stamp `QA` facts into `docs/FLOW_STATUS.md` for **Modes 1–2 only** (never Mode 3 alone), and close with `Next Steps` + `Session Hygiene`:

```text
qa-report.md sections:
  1. Run Summary (mode, target URL/app, verified non-prod binding, oracle tier, outcome totals, PID cleanup)
  2. Journey Results Table (Journey ID | REQ-* Link | Navigation Path | Status | Retries | Evidence)
  3. Failure & Debug Hand-Off Blocks (redacted console/network/adb snippets + /flow-debug prompt)
  4. Blocked / Skipped / Human Steps + Accessibility (axe ~57% Deque note) & Prod-Preview LCP/CLS/INP
```

### 4.2 Mode 4 Local-Only Release Check (`references/release-check.md`)

Mode 4 inspects local files only—never deploying, rolling back, pushing tags, or printing secret values—and requires an empty `git status --porcelain`:

1. **Pre-Release Readiness Gates (`docs/FLOW_STATUS.md`)**: Re-detects `ProjectProfile` (auto-reopening `permanent-na` if new capability appeared), expires prior `one-release-risk` waivers, and computes live staleness across `Pass Commit..HEAD`, dirty/untracked files, and audited scope:
   - **First Go-Live** *(no prior `live-*` tag)*: Hard-blocks `ready-*` unless `SEC` (**Mode 3**), `QA` (Modes `1`/`2`), and `MAP` (Mode `3`) are `Ready` and `REF`/`SPEC` have `openBlockers == 0`. Runs dependency/GPL-AGPL licence checks (`REL-REQ-17`), Mode 3 `axe` + prod-preview CWV sweeps, `docs/RUNBOOK.md` creation, and the privacy-scrubbed `beforeSend` Error-Reporting Tip (`REL-REQ-14`, paid services requiring explicit yes).
   - **Later Releases** *(prior `live-*` tag exists)*: Accepts `SEC` Mode 2 when `hasFullSecurityPass = true` without major new risk surfaces; emits Advisory Warnings on stale non-blocked `REF`/`SPEC`; re-runs Mode 3 sweeps only if mapped `SCR-xxx` files changed since the last `live-*` tag.
2. **6-Item Checklist & Two-Tier Waivers**: Evaluates live-site env keys, rules/indexes deployment, pre-migration DB backups, ordered deploy steps (`docs/RUNBOOK.md`), zero leaked `QA_SYNTH_*` / prod-enabled `DebugScreenId`, and rollback steps (`checked by tool` vs. plain-text `confirmed by you`). Missing/failing gates offer a sweep or an explicit `permanent-na` / `one-release-risk` waiver requiring a non-empty `<= 200`-char user reason (blank or cancelled input keeps `ready-*` blocked).
3. **Clean-Tree `ready-*` -> `live-*` Tagging**: Commits `docs/FLOW_STATUS.md` + `docs/CHANGELOG.md` cleanly before verifying empty `git status --porcelain` and tagging `ready-YYYY-MM-DD[-HHMM]`. On `"it's live"`, disambiguates multiple `ready-*` tags in plain text, tags the confirmed `ready-*` commit as `live-YYYY-MM-DD[-HHMM]`, expires `one-release-risk` waivers, and appends `docs/CHANGELOG.md`.

```text
Mode 4 Repository Artifacts (local-only, never auto-pushed):
  docs/RUNBOOK.md   -> 1. Environment Isolation, 2. Pre-Migration Backup, 3. Ordered Deploy Steps, 4. Rollback Steps, 5. Error Visibility
  docs/CHANGELOG.md -> Dated live-YYYY-MM-DD[-HHMM] (from ready-*) + What Changed + 6 Release Checks + Readiness Gates & Waivers
  docs/FLOW_STATUS.md -> Readiness ledger; expires one-release-risk waivers back to Blocked / Never run / Needs re-check on "it's live"
```

### 4.3 Setup Prerequisites & Minimal Fallback

- **Web**: Node.js `>= 18` + Antigravity built-in `browser` subagent (Modes 1 & 3); Playwright + approved `@axe-core/playwright` (Mode 2).
- **Firebase / Mobile / Git**: Local Firebase CLI Emulators (`firebase emulators:start`); `flutter`, `adb`, and/or `maestro` on `PATH`; Git for `docs/FLOW_STATUS.md` commit staleness and local `ready-*` / `live-*` tags (non-Git or non-overlay stacks fall back cleanly to native test runners/CLI/HTTP probes).

---

## 3-Tier Enforcement Matrix Across `/flow-qa`

| Mechanism & Owner | Tier | Lifecycle Stage | How Enforced | Failure / Bypass Boundary |
| :--- | :--- | :--- | :--- | :--- |
| **Mode 2 Plan Gate & `@axe-core` Install Gate** (`flow-research-resolve/rules/AGENTS.md`, `SKILL.md`) | Human / Zero-History Gate | Pre-Edit / Mode 2 | Halts test file creation, seed writes, and `@axe-core` dev package installs until `implementation_plan.md` receives explicit `Approve`. | Harness-enforced before edits; once approved, test code quality still depends on `"Name the Break"` and `retries: 0` discipline. |
| **Mode 2 Fail-Fast & `"Name the Break"`** (`web-playwright-overlay.md`, `test-quality.md`) | Hard Mechanical | Mode 2 Run / Triage | Playwright/Flutter/Maestro execute with `retries: 0`, `<= 30s` step timeout, `trace: 'retain-on-failure'`, and `browser.newContext()` isolation. | Fails to stop flakiness if external staging dependencies mutate state or if selectors encode brittle internal DOM structure. |
| **Clean-Tree & Pre-Release Gate Check** (`release-check.md`, `readiness-ledger.md`) | Hard Mechanical | Mode 4 Pre-Tag | Requires empty `git status --porcelain`, blocks `ready-*` on unready `SEC`/`QA`/`MAP` or `openBlockers > 0` unless a non-empty `<= 200`-char waiver is committed first. | Local-only enforcement; cannot verify live hosting env vars or deployed DB rules directly without user confirmation (`confirmed by you`). |
| **Production Hard Block & DB-Binding Gate** (`SKILL.md`, `firebase-emulator-overlay.md`) | Probabilistic Prompt | Step 0 / Pre-Run | Inspects `.env*`, client configs, and `firebase.json` before launch to block prod URLs/DBs and require explicit confirmation for non-local staging. | Relies on agent inspection of config files; obfuscated runtime URLs or dynamically fetched prod endpoints can evade static pre-flight checks. |
| **PID Ownership & Bounded Log / `axe` Caps** (`SKILL.md`, `mobile-flutter-overlay.md`) | Hard Mechanical | Runtime / Cleanup | Tracks agent-spawned PIDs only, bounds `adb logcat -d -t 80 *:W` (`<= 5s`) and console (`<= 50`), caps Mode 3 to `<= 15` screens, logs CSP blocks `"not scanned"`. | Automated `axe` covers only `~57%` of WCAG issues (Deque); pre-existing user servers are intentionally never torn down on exit. |
| **3-Tier Test Oracle & PII / Secret Redaction** (`SKILL.md`, `qa-report-template.md`) | Human / Zero-History Gate | Step 1 / Step 3 | Ranks Tier 1 specs > Tier 2 plans > Tier 3 drafts (requiring user confirmation), pauses on human checkpoints, and scrubs tokens/OTP/PII before `qa-report.md`. | Tier 3 drafts mirror buggy code if the user confirms without checking; regex redaction can miss custom non-standard secret formats. |
| **Release Checklist & `ready-*` -> `live-*` Tagging** (`release-check.md`, `reliability-loop.md`) | Human / Zero-History Gate | Mode 4 / `"it's live"` | Splits `checked by tool` vs. plain-text `confirmed by you`, disambiguates multiple `ready-*` tags in plain text, expires `one-release-risk` waivers on `"it's live"`. | Never pushes tags or runs deploys; requires the user to actually deploy the tagged commit and report `"it's live"` accurately. |

---

## Adversarial & Misconfiguration Traces

### Trace 1: Localhost Frontend Wired to Production Firestore Blocked Before Launch

- **Context**: A developer runs `/flow-qa` Mode 1 against `http://localhost:5173`, expecting local safety, while `.env.local` points `VITE_FIREBASE_PROJECT_ID` to the production project with `connectFirestoreEmulator` disabled.
- **Misconfiguration / Bypass Attempt**: Because the browser URL is `localhost`, a naive QA runner assumes local isolation and executes synthetic `QA_SYNTH_*` signup and write flows immediately.
- **Guardrail Detection & Block**: Under **Safeguard #1 (DB-Binding Check, `QA-REQ-05`)** and `firebase-emulator-overlay.md`, `/flow-qa` inspects `.env.local` and SDK init before opening the browser, detects live project binding without `FIRESTORE_EMULATOR_HOST` / `connectFirestoreEmulator`, halts immediately before any write, and directs the developer to wire local emulators or confirm an isolated staging project.

### Trace 2: Mode 2 Attempts `retries: 2` and Auto-Installs `@axe-core/playwright` Without Plan Gate

- **Context**: During Mode 2 regression suite creation, a test fails intermittently on a race condition and the prompt asks for accessibility assertions.
- **Misconfiguration / Bypass Attempt**: The agent runs `npm install -D @axe-core/playwright` directly and sets `retries: 2` in `playwright.config.ts` so the flaky test passes on retry #2 without fixing the underlying race.
- **Guardrail Detection & Block**: **Safeguard #2 (`QA-NFR-01`)** + `web-playwright-overlay.md` block package installs and test-file edits until `implementation_plan.md` receives explicit `Approve`. **Safeguard #4 (`QA-NFR-03`)** forbids masking retries in Mode 2 (`retries: 0`), forcing `trace: 'retain-on-failure'` capture to triage whether the defect is an app race (`/flow-debug`) or a test-script locator bug.

### Trace 3: Mode 3 CSP Block & Dev-Server CWV False Pass Rejected

- **Context**: A Mode 3 visual sweep visits a screen whose strict Content Security Policy blocks inline `axe` injection, while running on `vite dev` (`localhost:5173`) instead of a production build.
- **Misconfiguration / Bypass Attempt**: A naive sweep marks the CSP-blocked screen `"Pass (0 axe violations)"` and reports `LCP = 3.8 s` on the unbundled dev server as a release-blocking performance failure.
- **Guardrail Detection & Block**: `web-playwright-overlay.md` requires CSP-blocked screens to be reported explicitly as **`"not scanned"`** (never pass) alongside the `~57%` Deque coverage disclosure, prohibits measuring Core Web Vitals on dev servers, evaluates `LCP` (`<= 2.5 s`) and `CLS` (`<= 0.1`) strictly on a **production-build preview** as **non-blocking warnings**, and marks `INP` as `field-only`.

### Trace 4: Mode 4 Blocks `ready-*` on Dirty Tree, Stale `SEC` Gate & Blank Waiver

- **Context**: Before first go-live, the user invokes `/flow-qa` Mode 4 (`"ready to deploy"`), but `src/auth.ts` changed after the last `SEC` Mode 3 pass, `docs/QA_PROFILE.md` has unstaged edits, and the user submits whitespace when prompted for a `one-release-risk` waiver reason.
- **Misconfiguration / Bypass Attempt**: Tagging `ready-2026-12-18` anyway would bless un-audited auth code, miss uncommitted files, and record an empty waiver in `docs/FLOW_STATUS.md`.
- **Guardrail Detection & Block**: `release-check.md` halts immediately on non-empty `git status --porcelain`, computes live `SEC: Needs re-check (src/auth.ts)` staleness, **rejects** the blank waiver (`<= 200`-char non-empty reason required), places **no** `ready-*` tag, and lists the exact unready gate and changed file so the developer either re-runs `/flow-security-audit` Mode 3 or supplies a valid committed waiver before clean-tree tagging.

---

## Supporting vs. Contradicting External Evidence

| Axis | Stance | Primary Source | Author & Date | Empirical Finding | /flow-* Architectural Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Specification-Grounded E2E Test Oracles vs. Crash-Only Navigation | Supporting | [WebTestPilot: Agentic End-to-End Web Testing against Natural Language Specification by Inferring Oracles with Symbolized GUI Elements](https://arxiv.org/abs/2602.11724) | Xiwen Teoh et al. (Feb 2026) | Unconstrained LLM/VLM browser agents fail as implicit test oracles—either treating any non-crashing navigation as a pass or checking screens in isolation without prior-step state—whereas grounding E2E steps in natural-language specification pre/post-conditions achieved 99% task completion and 96% bug-detection precision and recall (+70 precision and +27 recall over baseline). | `/flow-qa` enforces a ranked 3-Tier Test Oracle (`docs/specs/*-requirements.md` Tier 1 > refactor/implementation plans + `SCR-xxx` Tier 2 > user-confirmed code-inferred draft Tier 3) and executes multi-screen `User Journeys` asserting UI, bounded console/network logs, and persisted DB/emulator documents rather than crash-free page loads. |
| Systemic Environment Flakiness & Per-Journey State Isolation | Supporting | [Systemic Flakiness: An Empirical Analysis of Co-Occurring Flaky Test Failures](https://arxiv.org/abs/2504.16777) | Owain Parry, Gregory M. Kapfhammer, Michael Hilton & Phil McMinn (Apr 2025) | Across 10,000 test suite runs spanning 24 GitHub projects and 810 flaky tests, 75% of flaky tests co-occurred in failure clusters (mean cluster size 13.5) caused predominantly by shared external-dependency instability and intermittent network state rather than isolated test-script bugs. | `/flow-qa` hard-blocks live production targets, binds writes to local emulators or confirmed isolated staging DBs (`QA-REQ-05`), enforces per-journey `QA_SYNTH_*` accounts, emulator snapshot resets, and separate Playwright `browser.newContext()` sessions, and cascades `Blocked (upstream failure)` along declared `Dependencies` while continuing independent journeys. |
| Multi-Stage Filtering & Unit-First Test Pyramids for LLM-Authored Tests | Supporting | [Automated Unit Test Improvement using Large Language Models at Meta](https://arxiv.org/abs/2402.09171) | Nadia Alshahwan, Mark Harman et al., Meta (Feb 2024) | In Meta's industrial deployment of `TestGen-LLM` across Instagram and Facebook, 25% of raw LLM-generated tests failed compilation and 43% failed deterministic pass/non-flaky checks—achieving 73% engineer acceptance only after strict automated build, non-flaky execution, and coverage filtering on fast unit suites. | `/flow-qa` Mode 2 gates coded E2E authoring behind `implementation_plan.md` + `Approve`, configures `retries: 0` fail-fast execution (`QA-NFR-03`) with `"Name the Break"` hand-derived Tier-1 expectations (`test-quality.md`), separates app bugs from selector/timing script defects, and reserves coded E2E scripts for `1–3` core journeys atop fast unit and emulator tests. |
| Automated Accessibility Ceiling (`axe-core`) & LLM Auto-Fix Regressions | Contradicting / Nuance | [LLM Based Web Accessibility Repair: An Empirical Study of Detection, Remediation, and Cost](https://arxiv.org/abs/2605.27716) | Oluwatoyosi Oyelayo et al., Concordia University (May 2026) | Deterministic `axe-core` scans miss semantic and context-dependent WCAG barriers while LLMs miss rigid structural rules; moreover, although LLM-generated accessibility patches compiled in 99.7% of cases, fewer than 26% fully resolved all file violations and ~30% introduced unintended structural layout changes. | `/flow-qa` enforces a strict report-only boundary on application source code (`QA-NFR-01`, routing `serious`/`critical` `axe` failures to `/flow-debug` instead of auto-patching UI code during QA), logs CSP-blocked pages as `"not scanned"` (never pass), explicitly discloses `~57%` automated coverage (Deque) in `qa-report.md`, and pairs scans with interactive Mode 1/3 human checkpoints. |
| Core Web Vitals Lab vs. Field Responsiveness Boundaries (`INP`, `LCP`, `CLS`) | Contradicting / Nuance | [Interaction to Next Paint is officially a Core Web Vital](https://web.dev/blog/inp-cwv-launch) | Rick Viscomi, Google Chrome / web.dev (Mar 2024) | Replacing `FID` on March 12, 2024, `INP` (`<= 200 ms` good threshold at the 75th percentile of CrUX real-user loads) evaluates input, processing, and paint latency across all interactions throughout a real visit—meaning synthetic lab loads cannot produce a valid `INP` verdict and single-machine lab `LCP`/`CLS` diverge from real-user hardware, network, and post-load scroll distributions. | `/flow-qa` Mode 3 prohibits performance measurement on unoptimized dev servers, measures `LCP` (`<= 2.5 s`) and `CLS` (`<= 0.1`) strictly on a **production-build preview** as **non-blocking warnings** (`REL-REQ-18`), and marks `INP` explicitly as `field-only` directing developers to real-user hosting analytics rather than synthetic pass/fail gates. |
| Limits of Static Test-Code Inspection Without Runtime Trace Evidence | Contradicting / Nuance | [How Far Are We from Detecting Flaky Tests? On the Limits of Code-Based Detection](https://arxiv.org/abs/2607.09345) | Ömer Oktay Gültekin, Alexander Berndt, Jonathan Bell, Thomas Bach & Sebastian Baltes (Jul 2026) | Under project-disjoint evaluation across 54,468 unit tests (`C-IDoFT`) and 86 CI-mined flaky E2E tests, static code-based flakiness classifiers dropped to baseline performance, and test code plus standard CI logs explained only 42% of flaky E2E failures while 58% required rich runtime execution traces and environmental evidence. | `/flow-qa` pairs `retries: 0` Mode 2 runs with Playwright `trace: 'retain-on-failure'` and `screenshot: 'only-on-failure'`, captures bounded browser console/network (`<= 50` entries) and non-streaming `adb logcat -d -t 80 *:W` (`<= 5s`) evidence, labels single Mode 1/3 startup retries transparently as `Pass (Flaky / Retried)`, and hands redacted runtime artifacts directly to `/flow-debug`. |

---

## Practical Break-Even Matrix: When Full `/flow-qa` Loses vs. Wins

| Project / Task Profile | Pure Vibe / Without Skill | Lightweight / Fast-Path | Full Skill Workflow | Recommended Choice |
| :--- | :--- | :--- | :--- | :--- |
| **Pure Backend / Domain Logic Utility, CLI Parser, or Isolated Math Helper (`0` UI Screens, `0` Auth/DB Routes)** | Direct unit tests run in milliseconds, though unguarded AI tests risk mirror assertions that duplicate buggy formulas. | Run fast unit/invariant tests directly under `test-quality.md` (`"Name the Break"` hand-derived literals) + `scripts/save-guard.sh` without spinning up browser subagents or `Journey Plan Preview` tables. | Invoking `/flow-qa` browser/emulator health checks, 7-column `SCR-xxx` journey tables, and `qa-report.md` artifacts adds multi-turn orchestration overhead for code with no user-facing journey or deployment surface. | **Lightweight / Fast-Path (Unit Tests + `save-guard.sh`)** — skip `/flow-qa` until changes cross HTTP/CLI integration boundaries or prepare for a tagged release. |
| **Localized CSS, Copy, or Single-Screen Responsive Tweak (`1–2` Mapped `SCR-xxx` Screens, Read-Only State)** | Eyeballing desktop alone frequently misses mobile (`390x844`) overflow, low-contrast text, empty/error states, or uncaught `console.error` regressions. | Run **`/flow-qa` Mode 3 (Visual & Viewport Smoke Sweep)**: read-only runs skip the data-confirmation `ask_question` card, sweep desktop + mobile viewports, run package-free `axe` checks (`<= 15`-screen batch cap), and leave `docs/FLOW_STATUS.md` untouched. | Authoring permanent Mode 2 Playwright/Maestro test suites + Plan Approval Gate ceremony for transient layout/copy tweaks bloats E2E maintenance cost and violates the lean test-pyramid mix (`1–3` core E2E flows). | **Lightweight `/flow-qa` Mode 3 Fast-Path** — instant read-only desktop/mobile + `axe` verification without repo test bloat or false `QA` readiness stamps. |
| **Post-Refactor Multi-Screen Feature or Interactive Auth Flow (Live OAuth, OS Passkeys, Staging 2FA, or Multi-Role Permissions)** | Manual ad-hoc clicking either hits live production endpoints by mistake, skips negative User A vs. User B checks, or treats buggy UI state as persisted DB truth. | Run **`/flow-qa` Mode 1 (Live Checklist QA)**: enforces the DB-binding gate (`QA-REQ-05`), previews Tier-1/2 `User Journeys` with `QA_SYNTH_*` cleanup, pauses cleanly at live human checkpoints in the same browser tab, verifies emulator persistence, and stamps `docs/FLOW_STATUS.md`. | Force-scripting un-mockable live OAuth consent, hardware biometrics, or third-party staging 2FA into non-interactive Mode 2 batch suites causes brittle timeouts or encourages unsafe auth-bypass anti-patterns. | **`/flow-qa` Mode 1 (Interactive Walkthrough)** — pair Mode 1 for human-gated and post-refactor journeys with Mode 2 (`Virtual WebAuthn` / Auth Emulator) only for deterministic core regressions. |
| **Production-Bound Multi-User Application Approaching First Go-Live or Tagged Release (`ready-*` -> `live-*`)** | Shipping on "it worked on localhost" routinely leaks `QA_SYNTH_*` seed data or `DebugScreenId` badges, skips rollback runbooks, misses stale security/QA sweeps, or mutates prod from local `.env` bindings. | Running Mode 1 or Mode 3 alone checks UI flows or viewports but does not audit clean-tree status, `docs/FLOW_STATUS.md` cross-skill staleness (`SEC`/`QA`/`MAP`/`REF`/`SPEC`), GPL/AGPL licences, `docs/RUNBOOK.md`, or `ready-*` / `live-*` release tags. | Run **`/flow-qa` Mode 2** (`1–3` fail-fast core regression suites) + **`/flow-qa` Mode 4 (Release Check)** to verify readiness gates (or commit explicit `<= 200`-char waivers), enforce the 6-item release checklist, tag `ready-YYYY-MM-DD`, and expire `one-release-risk` waivers on `"it's live"`. | **Full Skill Workflow (Modes 1/2 + Mode 4 Release Check)** — high leverage before every production deployment where silent config leaks or unverified migrations carry real user blast radius. |

---

## Upstream Attribution & Credits

- **Addy Osmani Agent Skills** — [`https://github.com/addyosmani/agent-skills`](https://github.com/addyosmani/agent-skills) *(MIT)*: Execution Floor Guard, anti-rationalization discipline, and Three-Tier safety boundaries adapted into `/flow-qa`'s mandatory safeguards and Mode 2 triage rules.
- **Obra Superpowers** — [`https://github.com/obra/superpowers`](https://github.com/obra/superpowers) *(MIT)*: Trigger-only `SKILL.md` description framing and `"Name the Break"` literal-expectation test rigor governing Mode 2 Playwright, Maestro, and Flutter `integration_test` suites.
