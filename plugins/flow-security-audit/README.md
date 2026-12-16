# Flow Security Audit (`/flow-security-audit`)

An attacker-mindset threat-modeling and red-team security audit plugin for Antigravity, designed to catch exploitable vulnerabilities, auth/rule bypasses, injection vectors, leaked secrets, and billing/wallet-drain risks before shipping.

## 3 Audit Modes

| Mode | When to Use | What It Does |
| :--- | :--- | :--- |
| **1. Design Threat Model** | Before coding a new feature or spec (`docs/specs/<slug>-requirements.md`) | Maps assets, entry points, trust boundaries, STRIDE attacker scenarios, and required `NFR-*` controls. |
| **2. Targeted Red-Team Check** | After implementing or changing a high-risk flow | Focused red-team review of a specific auth flow, endpoint/Cloud Function, webhook, payment path, AI feature, or recent diff (checking Security Front-Door boundary imports). |
| **3. Full Pre-Launch Red-Team Audit** | Before release or major milestones | Spawns **3 parallel zero-history `research` subagents** (plus auto-detected stack overlays) checking client/UI privileged SDK/outbound bypasses and runs safe local-only automated checks. |

## Strict Local-Only Safety Boundary

- **100% Read-Only Assessment First**: During assessment, zero workspace files are modified—only `security_audit_report.md` is generated until you approve a remediation plan.
- **Local-Only Active Checks**: Active checks (dependency CVE audits, secret/Git-history scans, local emulator rules tests) run strictly against local source code, `localhost`, and local emulators. `/flow-security-audit` **never** scans, fuzzes, or sends attack payloads to live production, staging, or external third-party hosts.
- **Specialist Firebase Rules Hygiene**: Consults `firebase-security-rules-auditor` when Firestore/Storage rules exist and strictly delegates any `firestore.rules` creation or edits to the `firestore-rules-author` subagent.
- **Prove-It Negative Exploit Tests & Decision Memory**: Approved fixes create a `pre-security-YYYYMMDD` Git tag, include negative tests proving each exploit is blocked, and track resolved/accepted risks in `docs/security-history.md`.

## Stack Overlays & Lenses

- **Layer 1 — Universal Red-Team Lenses** ([universal-redteam-lenses.md](skills/flow-security-audit/references/universal-redteam-lenses.md), adapted from MIT-licensed `addyosmani/agent-skills`):
  1. **Red-Team 1**: Auth, Access Control & Business-Logic Abuse (IDOR, privilege escalation, server/Admin SDK rule bypass, webhook forgery, replay/race/double-spend)
  2. **Red-Team 2**: Injection, Input Boundaries & AI/API Safety (SQL/NoSQL/command injection, XSS, SSRF, path traversal, uploads/CSV formula injection, LLM prompt injection, CORS/CSP/cookies)
  3. **Red-Team 3**: Secrets, Supply Chain & Wallet-Drain / DoS Abuse (hardcoded & Git-history secrets, client-exposed keys, dependency CVEs, missing rate limits/quotas/App Check)
- **Layer 2 — Auto-Detected Stack Overlays**:
  - **Web / Firebase / Firestore** ([web-firebase-security-overlay.md](skills/flow-security-audit/references/web-firebase-security-overlay.md)) — auto-loaded when `package.json`, `firebase.json`, `firestore.rules`, or `storage.rules` is present.
  - **Android / Flutter / SQLite** ([android-flutter-security-overlay.md](skills/flow-security-audit/references/android-flutter-security-overlay.md)) — auto-loaded when `pubspec.yaml` or `android/` is present.

## Plugin Structure

```text
plugins/flow-security-audit/
├── plugin.json
├── README.md
├── assets/
│   └── logo.svg
└── skills/
    └── flow-security-audit/
        ├── SKILL.md
        └── references/
            ├── universal-redteam-lenses.md
            ├── web-firebase-security-overlay.md
            ├── android-flutter-security-overlay.md
            └── security-report-template.md
```
