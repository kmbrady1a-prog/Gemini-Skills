# Flow QA (`/flow-qa`)

A reusable, stack-agnostic Antigravity plugin for **automated end-to-end functional, data, and visual QA** across both **First Builds** and **post-refactor / feature verification passes**. Built to turn specifications, refactor plans, and checklists into real multi-screen user journeys without ever hitting production or polluting your repository.

## 4 QA Operating Modes

| Mode | When to Use | What It Does |
| :--- | :--- | :--- |
| **1. Live Checklist QA** | Immediately after a refactor, new feature, or QA checklist | Walks the live running app end-to-end (UI flows, bounded console/network logs, DB/emulator state) and pauses cleanly for live human checkpoints. |
| **2. Repeatable E2E Suite** | When you want fast, repeatable regression tests | Authors or updates non-interactive coded tests (Playwright, Maestro, Flutter `integration_test`, or native runner) under the Plan Approval Gate and triages *app defects* vs. *script bugs*. |
| **3. Visual & Viewport Smoke Sweep** | Verifying screen health, layout & empty/error states | Sweeps mapped `SCR-xxx` screens/routes across desktop (`1280x800`) and mobile (`390x844`) viewports in `<= 15`-screen batches with `axe` accessibility & LCP/CLS performance warnings. |
| **4. Release Check** | Before deploying, going live, publishing, or confirming `"it's live"` | Runs local-only pre-release checks, manages `docs/RUNBOOK.md` & `docs/CHANGELOG.md`, and places local `ready-*` / `live-*` tags without ever pushing or auto-deploying. |

## Core Safeguards & Workflow Highlights

- **3-Tier Source-of-Truth Test Oracle**: Strictly ranks `docs/specs/*-requirements.md` & explicit checklists (**Tier 1**) > refactor/implementation plans + affected `SCR-xxx` (**Tier 2**) > code-inferred **drafts** (**Tier 3**, requiring user approval)—never treating buggy code as intended behavior.
- **Plain-English Journey Plan Preview**: Translates changed files into full **User Journeys** (`Journey ID | REQ-* Link | Preconditions & Synthetic Data | Navigation Path (SCR-xxx) | Expected Result | Auto vs. Human | Dependencies`) and confirms before executing or writing E2E scripts.
- **Strict Production Hard Block & DB-Binding Gate**: Hard-blocks automated QA against production URLs or production DBs. Even for `localhost` / `127.0.0.1`, verifies active `.env*`, API URLs, and emulator/staging DB bindings before launching; non-local staging requires explicit confirmation of both target URL and DB isolation.
- **Zero-Secret & Zero-PII Synthetic Data**: Reuses project seed scripts/snapshots or generates `QA_SYNTH_*` / `555-01xx` fixtures with deterministic cleanup, and redacts tokens, cookies, API keys, verification codes, and PII from all captured logs before writing `qa-report.md`.
- **Clean Human Checkpoints & Failure Cascading**: Mode 1 & 3 pause with exact instructions for passkeys/biometrics, real 2FA, CAPTCHAs, or payments (`Human-Verified` / `Human-Failed` / `Skipped`); independent journeys continue on failure while dependent journeys cascade to `Blocked (upstream failure)`.
- **Zero Always-On Rules**: Adds zero `rules/` files (`QA-NFR-04`), keeping per-turn baseline context untouched.

## Lazy v1 Stack Overlays & Non-Overlay Fallback

- **Web & Browser / Playwright** (`skills/flow-qa/references/web-playwright-overlay.md`): Built-in `browser` subagent for Modes 1 & 3; isolated multi-context Playwright + Chromium Virtual WebAuthn for Mode 2.
- **Firebase & Firestore Emulators** (`skills/flow-qa/references/firebase-emulator-overlay.md`): Automated Auth Emulator phone verification codes (`555-01xx`), snapshot import/export & per-journey reset, and UX permission checks (deferring adversarial rules red-teaming to `/flow-security-audit` and `firestore.rules` edits to `firestore-rules-author`).
- **Mobile — Maestro & Flutter `integration_test`** (`skills/flow-qa/references/mobile-flutter-overlay.md`): Local device/emulator checks, host-OS diagnostics, Maestro YAML flows, Flutter widget integration tests, screenshots, and bounded `adb logcat -d -t 80 *:W` (`<= 5s`).
- **Other Stacks (Fallback)**: Auto-detects native test runners, CLIs, or HTTP endpoints without requiring any overlay.

## Plugin Structure

```text
flow-qa/
├── plugin.json                                     # Antigravity plugin manifest
├── README.md                                       # Plugin overview & modes guide
├── assets/logo.svg                                 # Plugin icon
└── skills/
    └── flow-qa/
        ├── SKILL.md                                # Lean stack-agnostic core workflow (<= 160 lines)
        └── references/
            ├── web-playwright-overlay.md           # On-demand Web (browser subagent + Playwright) overlay
            ├── firebase-emulator-overlay.md        # On-demand Firebase/Firestore Emulator overlay
            ├── mobile-flutter-overlay.md           # On-demand Mobile (Maestro + Flutter integration_test) overlay
            ├── release-check.md                    # On-demand Mode 4 Release Check, RUNBOOK & CHANGELOG templates
            └── qa-report-template.md               # Redacted Evidence & /flow-debug hand-off report template
```
