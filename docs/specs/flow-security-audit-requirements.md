# Requirements Specification: `flow-security-audit` (`/flow-security-audit`)

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
Rapid AI-assisted development accelerates feature delivery, but security flaws frequently hide at trust boundaries: missing per-resource authorization (IDOR), Cloud Functions or Admin SDK routes that bypass client Firestore rules, unverified webhooks, SSRF/injection vectors, unsafe LLM output handling, leaked secrets in `.env*` or Git history, and unbounded endpoints vulnerable to billing/wallet-drain attacks. General refactoring audits focus on structural health and maintainability, whereas teams also need a dedicated, attacker-mindset security audit workflow that threat-models designs before coding, hunts exploitable vulnerabilities across code and dependencies, and proves fixes with negative exploit tests—all without ever probing live production infrastructure.

### Goals
- Provide a stack-agnostic, attacker-mindset security audit plugin triggered via `/flow-security-audit` covering pre-code threat modeling, targeted red-team checks, and full pre-launch red-team audits.
- Reuse and adapt proven security auditor checklists, OWASP Top 10 / LLM Top 10 controls, and adversarial fresh-context review principles from `addyosmani/agent-skills` (MIT).
- Align stack overlay terminology seamlessly with `flow-refactor-audit` (`Web / Firebase` and `Android / Flutter`).
- Enforce a strict local-only safety boundary and read-only assessment default before user-approved remediation.
- Track resolved findings and user-accepted/deferred risks in `<workspace>/docs/security-history.md`.

### Explicit Non-Goals / Deferred Scope
- **No External or Production Probing**: Never scan, fuzz, exploit, or send attack payloads to live production servers, staging URLs, or external third-party hosts.
- **No Unapproved Code Modifications During Assessment**: Steps 0–2 are strictly read-only; no workspace files are created or modified until the user selects a remediation plan or explicitly requests recording accepted risks in `docs/security-history.md`.
- **No Security-Control Bypassing**: Never bypass CAPTCHAs, authentication prompts, network boundaries, or access controls.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Native Antigravity plugin (`plugins/flow-security-audit/`) synced to Windows global plugins (`~/.gemini/config/plugins/flow-security-audit/`) via `scripts/sync-plugins.ps1`.
- **Stack / Integration Context**:
  - **Layer 1 (Universal Red-Team Lenses)**: Works on any language (`Dart`, `TypeScript/JavaScript`, `Python`, `C#`, `Kotlin`, `Go`, `Rust`, etc.) and storage model (`SQL`, `NoSQL/Firestore`, `Local Files`, `Cloud APIs`, `AI/LLM`).
  - **Layer 2 (Auto-Detected Stack Overlays)**: Automatically loads **Web / Firebase / Firestore** (`package.json`, `firebase.json`, `firestore.rules`, `storage.rules`) and **Android / Flutter / SQLite** (`pubspec.yaml`, `android/`) overlays when detected.
  - **Specialist Integration**: Reuses the `firebase-security-rules-auditor` skill checklist when Firestore/Storage rules exist and strictly delegates any `firestore.rules` creation or edits to the `firestore-rules-author` subagent.

### System / Workflow Diagrams

```mermaid
flowchart TD
    Start(["User invokes /flow-security-audit"]) --> Step0["Step 0: Inspect docs/PROJECT_MAP.md, GEMINI.md,\ndocs/security-history.md, manifests & overlays\n+ Route Mode (ask_question if ambiguous)"]
    Step0 --> Mode{"Selected Mode"}
    Mode -- "Mode 1: Design Threat Model" --> M1["Review docs/specs/<slug>-requirements.md:\nAssets, Entry Points, Trust Boundaries,\nSTRIDE Scenarios & Required NFR-* Controls"]
    Mode -- "Mode 2: Targeted Red-Team Check" --> M2["Attacker-Mindset Review of Specific\nAuth Flow, Endpoint/Function, Webhook,\nPayment Path, AI Feature, or Git Diff"]
    Mode -- "Mode 3: Full Pre-Launch Audit" --> M3["Spawn 3 Parallel Zero-History Research Subagents\n(Red-Team 1, 2, 3 + Auto-Detected Overlays)\n+ Local-Only Automated Checks (CVE, Secrets, Emulator)"]
    M1 --> Step2["Step 2: Write Plain-English security_audit_report.md\n+ ask_question Remediation Scope Selection"]
    M2 --> Step2
    M3 --> Step2
    Step2 --> Scope{"User Scope Choice"}
    Scope -- "Report Only" --> HistoryOnly["Record accepted/deferred risks in\ndocs/security-history.md (Zero code edits)"]
    Scope -- "Critical/High or Full Hardening" --> Step3["Step 3: Plan Approval Gate (implementation_plan.md)\n-> Annotated tag pre-security-YYYYMMDD\n-> Delegate firestore.rules to firestore-rules-author\n-> Apply Fixes + Prove-It Negative Exploit Tests\n-> Verify & Update docs/security-history.md"]
```

---

## 3. Functional Requirements

- **`SEC-REQ-01` — Plugin Identity, Manifest Hygiene & Visual Asset**
  - **Description**: Package the workflow as a native Antigravity plugin at `plugins/flow-security-audit/` following repository naming and manifest rules.
  - **Acceptance Criteria**:
    - `plugins/flow-security-audit/plugin.json` contains only allowed top-level keys (`name`, `displayName`, `version`, `description`, `logo`, `suggestedPrompts`), with `"name": "flow-security-audit"`, `"displayName": "Flow Security Audit"`, `"version": "0.1.0"`, and `"logo": "assets/logo.svg"`.
    - `plugins/flow-security-audit/assets/logo.svg` is a 128x128 dark rounded-tile SVG (`>=10%` transparent margin around `[14..114]`) featuring a crimson/amber security shield and keyhole/radar motif.
    - `plugins/flow-security-audit/skills/flow-security-audit/SKILL.md` uses valid YAML frontmatter (`name: flow-security-audit`, `description: ...`).

- **`SEC-REQ-02` — Mode 1: Design Threat Model (Pre-Code)**
  - **Description**: Threat-model planned features or specifications before code is written.
  - **Acceptance Criteria**:
    - Inspects `docs/specs/<slug>-requirements.md` (or user-provided architecture/feature proposal) to enumerate valuable assets, entry points, and trust boundaries.
    - Applies STRIDE-guided attacker scenarios and abuse cases to surface design gaps early.
    - Outputs concrete, testable `NFR-*` security requirements and mitigation guidance in `security_audit_report.md`.

- **`SEC-REQ-03` — Mode 2: Targeted Red-Team Check**
  - **Description**: Perform a fast, focused attacker-mindset review of a high-risk area or recent change.
  - **Acceptance Criteria**:
    - Targets a user-specified auth flow, API endpoint/Cloud Function, webhook handler, payment/billing path, file upload/export, AI/LLM integration, or Git diff.
    - Evaluates the target against relevant sections of `universal-redteam-lenses.md` and applicable stack overlays without forcing a full-repo sweep.

- **`SEC-REQ-04` — Mode 3: Full Pre-Launch Red-Team Audit & Local Automated Checks**
  - **Description**: Execute an exhaustive codebase security sweep combining 3 parallel zero-history adversarial reviewers and safe local-only automated checks.
  - **Acceptance Criteria**:
    - Spawns 3 parallel zero-history read-only `research` subagents mapped to:
      1. **Red-Team 1**: Auth, Access Control & Business-Logic Abuse (IDOR, privilege escalation, server/Admin SDK rule bypass, webhook signature forgery, replay/race/double-spend).
      2. **Red-Team 2**: Injection, Input Boundaries & AI/API Safety (SQL/NoSQL/command injection, XSS, SSRF, path traversal, unsafe uploads/CSV formula injection, LLM prompt injection, CORS/CSP/cookies).
      3. **Red-Team 3**: Secrets, Supply Chain & Wallet-Drain / DoS Abuse (hardcoded & Git-history secrets, client-exposed keys, dependency CVEs, missing rate limits/quotas/App Check against SMS/AI/DB billing exhaustion).
    - Runs safe local-only automated checks where applicable: package-manager CVE audit against committed lockfiles (read-only, never forced upgrades), secret/Git-history pattern scan (redacting any raw secret values in reports), and local emulator negative security rules tests when configured locally.

- **`SEC-REQ-05` — Auto-Detected Stack Security Overlays**
  - **Description**: Combine universal red-team checks with deep platform-specific overlays matching `flow-refactor-audit` terminology.
  - **Acceptance Criteria**:
    - Always loads `references/universal-redteam-lenses.md`.
    - Automatically loads `references/web-firebase-security-overlay.md` whenever `package.json`, `firebase.json`, `firestore.rules`, or `storage.rules` is detected.
    - Automatically loads `references/android-flutter-security-overlay.md` whenever `pubspec.yaml` or `android/` is detected.

- **`SEC-REQ-06` — Firebase Rules Auditor & `firestore-rules-author` Delegation**
  - **Description**: Enforce specialist hygiene and subagent boundaries for Firebase security rules.
  - **Acceptance Criteria**:
    - Consults the `firebase-security-rules-auditor` skill/checklist when `firestore.rules` or Cloud Storage rules exist in the workspace.
    - Strictly delegates any creation or modification of `firestore.rules` during remediation to the `firestore-rules-author` subagent—never editing `firestore.rules` directly in the main agent.

- **`SEC-REQ-07` — Plain-English `security_audit_report.md` & Scope Selection**
  - **Description**: Present clear, actionable, evidence-backed findings before proposing code edits.
  - **Acceptance Criteria**:
    - Writes `<appDataDir>/brain/<conversation-id>/security_audit_report.md` using `references/security-report-template.md` (`UserFacing: true`, `RequestFeedback: false`).
    - Includes Executive Risk Summary, Attack-Surface Map, Prioritized Findings Matrix (`SEC-001`+), Detailed Evidence & Exploit Cards (Attack Scenario, Real-World Impact, verified `file:line`, Severity, Likelihood, Effort, Fix, Negative Verification Test), Automated Local Scan Results, Skipped/Incomplete Lenses, and Previously Accepted Risks.
    - Calls `ask_question` offering: `(Recommended) Plan Critical & High Fixes + Negative Exploit Tests`, `Plan Full Hardening`, or `Report Only + Record Accepted Risks in docs/security-history.md`.

- **`SEC-REQ-08` — Approved Remediation Plan, Git Restore Tag, Negative Exploit Tests & History Sync**
  - **Description**: Execute user-approved security fixes safely with proof that each exploit is blocked.
  - **Acceptance Criteria**:
    - Follows the global Plan Approval Gate (`implementation_plan.md` + `ask_question` approval) before modifying workspace files.
    - Creates an annotated Git restore tag (`pre-security-YYYYMMDD`) before applying fixes (pushing to remote only if explicitly requested).
    - Adds **Prove-It negative exploit tests** (unit, integration, or local emulator rules tests) demonstrating each remediated attack vector is actively rejected.
    - Updates `<workspace>/docs/security-history.md` with resolved `SEC-xxx` items and any user-accepted/deferred risks (with rationale and review date).

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`SEC-NFR-01` — Strict Local-Only Safety Boundary**
  - **Description**: Prevent unintended impact on live systems, third-party services, or external hosts.
  - **Acceptance Criteria**:
    - Active scans, exploit tests, and emulator rules checks operate strictly against local source code, `localhost` dev servers, and local emulators (e.g., Firestore Emulator).
    - Never probes, fuzzes, or sends payloads to production URLs, staging environments, or external third-party hosts.

- **`SEC-NFR-02` — Read-Only Assessment Default**
  - **Description**: Protect workspace integrity during discovery and reporting.
  - **Acceptance Criteria**:
    - Zero workspace files are created, modified, or deleted during Steps 0–2; only `<appDataDir>/brain/<conversation-id>/security_audit_report.md` is written prior to user decision.

- **`SEC-NFR-03` — Evidence Integrity & Honest Coverage Reporting**
  - **Description**: Eliminate fabricated findings and silent coverage gaps.
  - **Acceptance Criteria**:
    - Every `SEC-xxx` finding cites verified `file:line` paths observed directly in files/tool output and classifies itself honestly as `Exploitable Defect`, `Probable Risk`, or `Hardening Opportunity`.
    - Any failed, timed-out, or skipped subagent lens or local automated scan is explicitly documented in the report's *Skipped / Incomplete Lenses* section.
    - Secret scans redact raw credential values before writing report output.

- **`SEC-NFR-04` — Decision Memory (`docs/security-history.md`)**
  - **Description**: Avoid nagging users repeatedly about consciously accepted trade-offs while still re-flagging regressions.
  - **Acceptance Criteria**:
    - Reads `<workspace>/docs/security-history.md` at Step 0 if present.
    - Lists previously accepted/deferred risks in the report without inflating active remediation counts, unless newly worsened or exposed on a new path.

- **`SEC-NFR-05` — Progressive Context Disclosure & Open-Source Attribution**
  - **Description**: Keep `SKILL.md` concise while preserving deep reference checklists and upstream license compliance.
  - **Acceptance Criteria**:
    - Detailed red-team lenses, stack overlays, and report templates reside in `skills/flow-security-audit/references/`.
    - `universal-redteam-lenses.md` includes clear MIT License attribution to `addyosmani/agent-skills`.

---

## 5. Domain Knowledge, External Data Sources & References

- **Adapted Open-Source Checklists & Personas**:
  - `addyosmani/agent-skills` (`https://github.com/addyosmani/agent-skills`, MIT License) — adapted patterns from `agents/security-auditor.md`, `skills/security-and-hardening/SKILL.md`, and `skills/doubt-driven-development/SKILL.md` (STRIDE threat modeling, Three-Tier Boundary System, OWASP Top 10 / LLM Top 10 2025, fresh-context adversarial review).
- **Internal Suite Alignment**:
  - `plugins/flow-refactor-audit/` — aligned terminology for **Web / Firebase / Firestore** and **Android / Flutter / SQLite** overlays, Git restore tags, and `docs/*-history.md` deferral tracking.

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale |
| :--- | :--- | :--- |
| **3 Audit Modes** | Design Threat Model (Mode 1), Targeted Red-Team Check (Mode 2), Full Pre-Launch Audit (Mode 3) | Covers the full lifecycle from pre-code spec review (`docs/specs/`) to targeted PR/diff checks and pre-release deep sweeps without over-scanning small tasks. |
| **3 Parallel Red-Team Lenses** | Auth/Access/Business-Logic, Injection/Boundaries/AI, Secrets/Supply-Chain/Wallet-Drain | Prevents critical auth or billing-abuse flaws from being drowned out by dependency noise while keeping subagent fan-out focused and zero-history. |
| **Separate `docs/security-history.md`** | Dedicated security history file distinct from `docs/audit-history.md` | Keeps security risk acceptances (with review dates and rationale) auditable independently from architectural refactoring history. |
| **Strict Local-Only Boundary** | Ban external/prod probing; restrict active checks to local code, `localhost`, and emulators | Guarantees `/flow-security-audit` can never accidentally trigger production alerts, corrupt live data, or violate external system boundaries. |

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
| 2026-11-30 | `v1.0` | Initial traceable specification created for `/flow-security-audit` (`SEC-REQ-01`..`SEC-REQ-08`, `SEC-NFR-01`..`SEC-NFR-05`). |
