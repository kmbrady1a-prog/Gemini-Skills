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
    M1 --> M1Report["Step 2 (Mode 1): Write security_audit_report.md\n+ ask_question (Update target spec NFR-* | Report Only | More to discuss)"]
    M1Report --> M1Choice{"Mode 1 Choice"}
    M1Choice -- "More to discuss" --> PauseM1["Pause quietly with brief plain-chat prompt\n(no cards, zero edits); wait for user reply"] --> M1Report
    M1Choice -- "Report Only" --> HistoryOnly["Record accepted/deferred risks in\ndocs/security-history.md (Zero code edits)"]
    M1Choice -- "Update target spec NFR-*" --> UpdateSpec["Append recommended NFR-* security controls\nto docs/specs/<slug>-requirements.md (immutable IDs)"]

    M2 --> Step2["Step 2 (Modes 2-3): Write Plain-English security_audit_report.md\n+ ask_question Remediation Scope Selection"]
    M3 --> Step2
    Step2 --> Scope{"User Scope Choice"}
    Scope -- "More to discuss" --> Pause["Pause quietly with brief plain-chat prompt\n(no cards, zero edits/plan); wait for user reply"] --> Step2
    Scope -- "Report Only" --> HistoryOnly
    Scope -- "Critical/High or Full Hardening" --> Step3["Step 3: Plan Approval Gate (implementation_plan.md\n+ neutral ask_question: Approve / More to discuss)\n-> Post-approval tag pre-security-YYYYMMDD*\n-> Delegate firestore.rules to firestore-rules-author\n-> Apply Fixes + Prove-It Negative Exploit Tests\n-> Verify & Update docs/security-history.md"]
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
    - Outputs concrete, testable `NFR-*` security requirements and mitigation guidance in `security_audit_report.md`, and routes Mode 1 Step 2 choices strictly to updating the target spec (`docs/specs/<slug>-requirements.md`), `Report Only`, or `More to discuss` (never code fixes or Git tags when no codebase exists).

- **`SEC-REQ-03` — Mode 2: Targeted Red-Team Check**
  - **Description**: Perform a fast, focused attacker-mindset review of a high-risk area or recent change.
  - **Acceptance Criteria**:
    - Targets a user-specified auth flow, API endpoint/Cloud Function, webhook handler, payment/billing path, file upload/export, AI/LLM integration, or Git diff.
    - Evaluates the target against relevant sections of `universal-redteam-lenses.md` and applicable stack overlays without forcing a full-repo sweep.

- **`SEC-REQ-04` — Mode 3: Full Pre-Launch Red-Team Audit & Local Automated Checks**
  - **Description**: Execute an exhaustive codebase security sweep combining 3 parallel zero-history adversarial reviewers and safe local-only automated checks.
  - **Acceptance Criteria**:
    - Spawns 3 parallel zero-history read-only `research` subagents (each passed **only** its adversarial Red-Team lens, active stack overlay, and target workspace/spec scope—stripped of prior conversation reassurance, author hypotheses, or "we already fixed auth" assumptions) mapped to:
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
    - Strictly delegates any creation or modification of `firestore.rules` during remediation to the `firestore-rules-author` subagent—never editing `firestore.rules` directly in the main agent. If `firestore-rules-author` is unavailable in the environment, stops and reports the blocked `firestore.rules` steps rather than editing rules directly.

- **`SEC-REQ-07` — Plain-English `security_audit_report.md` & Scope Selection**
  - **Description**: Present clear, actionable, evidence-backed findings before proposing code edits.
  - **Acceptance Criteria**:
    - Writes `<appDataDir>/brain/<conversation-id>/security_audit_report.md` using `references/security-report-template.md` (`UserFacing: true`, `RequestFeedback: false`).
    - Includes Executive Risk Summary, Attack-Surface Map, Prioritized Findings Matrix (`SEC-001`+), Detailed Evidence & Exploit Cards (Attack Scenario, Real-World Impact, verified `file:line`, Severity, Likelihood, Effort, Fix, Negative Verification Test), Automated Local Scan Results, Skipped/Incomplete Lenses, and Previously Accepted Risks.
    - In **Modes 2 & 3**, calls `ask_question` offering: `(Recommended) Plan Critical & High Fixes + Negative Exploit Tests`, `Plan Full Hardening`, `Report Only + Record Accepted Risks in docs/security-history.md`, or **`More to discuss`** (which emits a brief plain-chat prompt with no `ask_question` cards and zero edits/plan drafting, waits for the user's free-text reply, discusses freely, and returns to scope selection or exits cleanly). In **Mode 1 (Pre-Code Threat Model)**, calls `ask_question` offering **Update target spec (`docs/specs/<slug>-requirements.md`) with recommended `NFR-*` security controls**, `Report Only`, or **`More to discuss`**.
    - If all 3 Mode 3 subagents fail/time out and no automated local scan ran, halts and reports the coverage failure instead of offering remediation plan choices on an empty report.

- **`SEC-REQ-08` — Approved Remediation Plan, Git Restore Tag, Negative Exploit Tests & History Sync**
  - **Description**: Execute user-approved security fixes safely with proof that each exploit is blocked.
  - **Acceptance Criteria**:
    - Follows the global Plan Approval Gate (`plugins/flow-research-resolve/rules/AGENTS.md`, including read-only Plan Mode handling): writes `implementation_plan.md` + calls `ask_question` with **`Approve`** [no `(Recommended)`] and **`More to discuss`** (plain-text fallback if `ask_question` is unavailable), pausing quietly on **`More to discuss`** with no cards and zero workspace edits/commands until free-text discussion settles, then updating/keeping the plan or cancelling before modifying workspace files.
    - Creates an annotated Git restore tag **only after** explicit `Approve` and before applying fixes (`pre-security-YYYYMMDD`, disambiguating same-day collisions with `-HHMM` or `-2`); warns and confirms stashing/checkpointing if the working tree is dirty, and warns before proceeding without a tag in non-Git folders.
    - Adds **Prove-It negative exploit tests** (unit, integration, or local emulator rules tests) demonstrating each remediated attack vector is actively rejected; if remediation breaks baseline tests or fails verification mid-execution, halts and offers user-confirmed rollback guidance to the restore tag.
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
  - `addyosmani/agent-skills` (`https://github.com/addyosmani/agent-skills`, MIT License) — adapted patterns from `agents/security-auditor.md`, `skills/security-and-hardening/SKILL.md`, and `skills/doubt-driven-development/SKILL.md` (STRIDE threat modeling, Three-Tier Boundary System [*Never / Ask First / Always Safe* actions], OWASP Top 10 / LLM Top 10 2025, fresh-context adversarial review).
- **Internal Suite Alignment**:
  - `plugins/flow-refactor-audit/` — aligned terminology for **Web / Firebase / Firestore** and **Android / Flutter / SQLite** overlays, Git restore tags, and `docs/*-history.md` deferral tracking.

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rejected Alternative(s) & Trade-Offs | Rationale |
| :--- | :--- | :--- | :--- |
| **3 Audit Modes** | Design Threat Model (Mode 1), Targeted Red-Team Check (Mode 2), Full Pre-Launch Audit (Mode 3) | Single full-repo audit mode only (rejected: forces slow full sweeps on single-feature specs or PR diffs) | Covers pre-code specs through pre-release sweeps without over-scanning small tasks. |
| **3 Parallel Red-Team Lenses** | Auth/Access/Business-Logic, Injection/Boundaries/AI, Secrets/Supply-Chain/Wallet-Drain | Single combined pass or folding into `flow-refactor-audit` Specialist C (rejected: critical auth/billing flaws drown in general code noise); trade-off: 3-subagent token cost in Mode 3 | Keeps adversarial focus sharp and zero-history across distinct attacker surfaces. |
| **Separate `docs/security-history.md`** | Dedicated security history file distinct from `docs/audit-history.md` | Merging into `docs/audit-history.md` (rejected: mixes security risk acceptances/review dates with structural refactors); trade-off: two history logs to maintain | Keeps security risk acceptances independently auditable. |
| **Strict Local-Only Boundary** | Ban external/prod probing; restrict active checks to local code, `localhost`, and emulators | Live staging/production DAST probing (rejected: risks triggering alerts, corrupting live data, or violating host boundaries); trade-off: misses live cloud IAM/WAF drift | Guarantees `/flow-security-audit` never harms live infrastructure. |
| **Report & Plan Discussion Off-Ramp** | Add `More to discuss` (quiet pause) at Step 2 (`Mode 1` & `Modes 2-3`) and Step 3 neutral `Approve` / `More to discuss` gate | Routing Mode 1 into code fixes or auto-drafting remediation plans immediately (rejected: inappropriate for pre-code specs and skips open trade-off discussion) | Matches pre-code specs to spec updates and lets users pause for free-text discussion before committing to plans. |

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
| 2026-12-04 | `v1.1` | Updated `SEC-REQ-07`, `SEC-REQ-08`, and workflow diagram to add `More to discuss` (quiet pause) to Step 2 remediation scope selection and align Step 3 plan approval with neutral `Approve` / `More to discuss`. |
| 2026-12-04 | `v1.2` | Applied Goldfish Mode 1 Must-Fix revisions (`SC-01`, `SC-02`, `SC-07`..`SC-11`): separated Mode 1 pre-code spec updates from Mode 2/3 code remediation, closed `More to discuss` diagram/resume loops, defined zero-history isolation and total subagent failure handling, added `firestore-rules-author` and post-approval Git tag collision/dirty-tree/rollback rules, defined Three-Tier Boundary System, and added rejected alternatives to Section 6. |
