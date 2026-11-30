---
name: flow-security-audit
description: >-
  Attacker-mindset security audit and threat-modeling workflow with three modes
  (Design Threat Model, Targeted Red-Team Check, Full Pre-Launch Red-Team
  Audit), auto-detected Web/Firebase and Android/Flutter security overlays,
  strict local-only automated checks, firebase-security-rules-auditor and
  firestore-rules-author integration, Prove-It negative exploit tests, and
  docs/security-history.md deferral tracking. Also triggered by /flow-security-audit.
---

# Flow Security Audit (`/flow-security-audit`)

Run an attacker-mindset threat model or red-team security audit across designs, targeted flows, or entire codebases—exposing exploitable trust-boundary failures, injection vectors, leaked secrets, and billing/wallet-drain risks before shipping.

---

## Mandatory Safeguards (Non-Negotiable)

1. **Read-Only Assessment by Default**: During **Steps 0–2**, NEVER create, edit, or delete application source code, config files, scripts, `.env*` files, CI workflows, or security rules. Only `<appDataDir>/brain/<conversation-id>/security_audit_report.md` may be written before the user selects a remediation scope (or chooses `Report Only` to record accepted risks in `docs/security-history.md`).
2. **Strict Local-Only Safety Boundary**: NEVER scan, fuzz, probe, or send attack payloads to live production servers, staging URLs, or external third-party hosts. Active checks (dependency audits, secret/Git-history scans, negative exploit tests, emulator checks) are strictly restricted to local source code, `localhost` dev servers, and local emulators (e.g., Firestore Emulator). Never bypass CAPTCHAs, authentication gates, or environment boundaries.
3. **Mandatory Specialist Delegation**: Whenever `firestore.rules` or `storage.rules` exist, read and apply the `firebase-security-rules-auditor` skill checklist during assessment. During remediation, **strictly delegate** any `firestore.rules` creation or modification to the `firestore-rules-author` subagent—never edit `firestore.rules` directly in the main agent.
4. **Evidence & Honesty**: Every `SEC-xxx` finding MUST cite verified `file:line` evidence (`file:///...#Lxx-Lyy`) observed directly in files or tool output, classify itself honestly as **`Exploitable Defect`**, **`Probable Risk`**, or **`Hardening Opportunity`**, rate **Severity (`Critical` / `High` / `Medium` / `Low` / `Info`)**, **Likelihood (`High` / `Medium` / `Low`)**, and **Effort (`S` / `M` / `L`)**, and never print raw secret values in reports (redact tokens/keys). Record any failed, timed-out, or skipped subagent lenses or automated scans explicitly under *Skipped / Incomplete Lenses & Coverage Gaps*.
5. **Decision Memory (`docs/security-history.md`)**: Read `<workspace>/docs/security-history.md` if present. Respect previously accepted/deferred risks (noting their rationale and review date under *Previously Accepted / Deferred Risks*) unless the risk has newly worsened, expanded to a new entry point, or passed its review date.

---

## Step 0: Workspace, Registry, Stack & Mode Discovery

1. **Low-Token Routing & Decision Memory**:
   - Check `docs/PROJECT_MAP.md` first (if present) to jump straight to mapped Screen IDs (`SCR-xxx`), Front-Door modules, backend functions, and specs without broad directory scans.
   - Read `GEMINI.md` (architecture rules, Shared Capabilities Registry) and `<workspace>/docs/security-history.md` (if present).
2. **Detect Stack, Storage, AI Surface & Load Overlays**:
   - Inspect project manifests (`package.json`, `firebase.json`, `firestore.rules`, `storage.rules`, `pubspec.yaml`, `android/`, `pyproject.toml`, `requirements.txt`, `go.mod`, `Cargo.toml`, `*.csproj`, `supabase/`, `prisma/`, `dataconnect/`).
   - **Always read [universal-redteam-lenses.md](references/universal-redteam-lenses.md)** first.
   - Auto-load **Layer 2 Stack Overlays** when detected:
     - **Web / React / JS / TS / Firebase / Firestore** (`package.json`, `firebase.json`, `firestore.rules`, or `storage.rules` present) → read [web-firebase-security-overlay.md](references/web-firebase-security-overlay.md) and consult the `firebase-security-rules-auditor` skill when rules files exist.
     - **Android / Flutter / Dart / SQLite** (`pubspec.yaml` or `android/` present) → read [android-flutter-security-overlay.md](references/android-flutter-security-overlay.md).
3. **Determine Audit Mode** (from user prompt, or call `ask_question` if ambiguous):
   - **Mode 1 — Design Threat Model (Pre-Code)**: Reviews `docs/specs/<slug>-requirements.md` (or a proposed feature/architecture doc) for valuable assets, entry points, trust boundaries, STRIDE attacker scenarios, abuse cases, and required `NFR-*` security controls before coding starts.
   - **Mode 2 — Targeted Red-Team Check**: Attacker-mindset review of a specific auth flow, API endpoint/Cloud Function, webhook handler, payment/billing path, file upload/export, AI/LLM feature, or recent Git diff.
   - **Mode 3 — Full Pre-Launch Red-Team Audit**: Exhaustive pre-release sweep using **3 parallel zero-history read-only `research` subagents** + auto-detected stack overlays + safe local-only automated checks.

---

## Step 1: Execute Selected Mode (Read-Only)

### Mode 1 — Design Threat Model (Pre-Code)
1. Read the target spec (`docs/specs/<slug>-requirements.md` or user-supplied design doc).
2. Map:
   - **Assets**: Credentials, session tokens, PII, payment/financial state, admin capabilities, paid AI/SMS/compute quotas.
   - **Entry Points & Trust Boundaries**: Every boundary where untrusted data enters (HTTP/callable APIs, forms, file uploads, webhooks, deep links, IPC/Intents, third-party payloads, LLM/RAG context and model output).
   - **STRIDE & Abuse Cases**: Walk Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service (including wallet-drain), and Elevation of Privilege over each boundary using [universal-redteam-lenses.md](references/universal-redteam-lenses.md) + detected stack overlays.
3. Produce concrete `SEC-xxx` design findings and recommended `NFR-*` security controls + abuse-case test requirements for the spec.

### Mode 2 — Targeted Red-Team Check
1. Identify the exact target files, endpoints, rules, or Git diff (`git diff` / recent commits) and trace every caller and downstream sink.
2. Apply an adversarial lens (*"How would an attacker break, bypass, or drain this?"*) using the matching sections of [universal-redteam-lenses.md](references/universal-redteam-lenses.md) and any active stack overlay.
3. Run relevant safe local-only checks on the target area if applicable (e.g., local rules test or lockfile check if dependencies changed).

### Mode 3 — Full Pre-Launch Red-Team Audit
1. **Spawn 3 Parallel Zero-History Read-Only `research` Subagents**:
   - Strip prior conversational reassurance or hypotheses ("we already fixed auth"). Give each subagent **only** its Red-Team Lens from [universal-redteam-lenses.md](references/universal-redteam-lenses.md), any active Stack Overlay (`web-firebase-security-overlay.md` / `android-flutter-security-overlay.md` / `firebase-security-rules-auditor`), the workspace path, and explicit adversarial instructions to *disprove* safety and cite verified `file:line` evidence:
     - **Red-Team 1 — Auth, Access Control & Business-Logic Abuse**: Broken auth/sessions, IDOR, privilege escalation, server/Admin SDK rule bypass, webhook signature forgery, replay/race/double-spend, OAuth/reset flaws.
     - **Red-Team 2 — Injection, Input Boundaries & AI/API Safety**: SQL/NoSQL/command injection, XSS, SSRF, path traversal & destructive derived paths, unsafe uploads/CSV formula injection, LLM prompt injection & excessive agency, CORS/CSP/cookies, error/PII leaks.
     - **Red-Team 3 — Secrets, Supply Chain & Wallet-Drain / DoS Abuse**: Hardcoded & Git-history secrets, client-exposed keys (`VITE_*`/`REACT_APP_*`/Dart/Android), dependency CVEs & install-script risks, missing rate limits/quotas/App Check/pagination caps enabling SMS/AI/DB billing exhaustion.
   - If any subagent fails, times out, or hits workspace limits, record that exact gap in *Skipped / Incomplete Lenses & Coverage Gaps*—never extrapolate or pretend it passed.
2. **Run Safe Local-Only Automated Checks** (strictly read-only & local):
   - **Dependency CVE Audit**: Run the detected package manager's native read-only audit against committed lockfiles (e.g., `npm audit --json` / `npm audit`, `pnpm audit`, `pip-audit`, `flutter pub outdated`, `dotnet list package --vulnerable`). **Never** run `npm audit fix --force` or modify lockfiles during assessment.
   - **Secret & Git-History Pattern Scan**: Scan source files, `.env*` examples/tracked files, and Git commit history (`git log -p` / `git grep` patterns for private keys, `BEGIN ... PRIVATE KEY`, `sk_live_`, `AIza`, Twilio `AC`/`SK` tokens, Bearer/JWT secrets) locally—**always redact** matched values in output (e.g., `AIza...REDACTED`).
   - **Local Emulator Negative Rules Tests** *(only if local emulator/test config exists)*: Check whether local Firestore/Storage emulator tests exist and can run safely against `localhost` emulators (never live Firebase projects). If no local emulator is configured or running, note that clearly as *Skipped (no local emulator configured)*.

---

## Step 2: Plain-English `security_audit_report.md` & Scope Selection

1. Read [security-report-template.md](references/security-report-template.md) and write `<appDataDir>/brain/<conversation-id>/security_audit_report.md` (`UserFacing: true`, `RequestFeedback: false`).
   - Translate every technical flaw into plain-English real-world impact (*account takeover, cross-user data leak, unauthorized admin action, SMS/AI wallet drain, or malicious file execution*).
   - For every `SEC-xxx` finding, include a concrete **Negative Verification Test** describing how a test will attempt the exploit and prove it is blocked.
2. Call `ask_question` with clear remediation choices:
   - `(Recommended) Plan Critical & High Fixes + Negative Exploit Tests`
   - `Plan Full Hardening (All Findings + Defense-in-Depth)`
   - `Report Only + Record Accepted Risks in docs/security-history.md`

---

## Step 3: Remediation Plan, Pre-Flight Git Tag, Negative Exploit Tests & History Sync

- **If the user chooses `Report Only`**:
  - Confirm which risks (if any) the user explicitly accepts/defers (with rationale and suggested review date), create or append `<workspace>/docs/security-history.md`, and make zero code edits.
- **If the user chooses remediation (`Critical & High` or `Full Hardening`)**:
  1. **Mandatory Plan Approval Gate**: Write `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) including the 4-Point Foundation & Reuse Check, ordered file-by-file fixes, `firestore-rules-author` delegation steps (if `firestore.rules` changes), and **Prove-It Negative Exploit Tests** for every remediated `SEC-xxx` finding. Call `ask_question` (`"Do you approve this implementation plan?"`) and wait for explicit approval before editing any workspace file.
  2. **Pre-Flight Git Restore Point**: After approval and *before* editing any workspace file, verify Git status and create an annotated restore tag (`git tag -a pre-security-YYYYMMDD -m "Restore point before flow-security-audit remediation"`). Push tags to remote **only** if explicitly requested by the user.
  3. **Firestore Rules Delegation**: Delegate any `firestore.rules` creation or modification strictly to the `firestore-rules-author` subagent.
  4. **Prove-It Negative Exploit Tests & Verification**: Write automated negative exploit tests (unit, API/Cloud Function, or local Firestore Emulator rules tests) that simulate each attack vector and assert rejection (`401`/`403`/`permission-denied`/validation error). Run the full static analyzer, linter, positive regression suite, and negative exploit tests, reporting exact pass/fail counts.
  5. **Update `docs/security-history.md` & `docs/PROJECT_MAP.md`**: Record the audit date, mode, `pre-security-YYYYMMDD` tag, resolved `SEC-xxx` findings + negative test paths, and any explicitly accepted/deferred risks (with rationale and review date). Update `docs/PROJECT_MAP.md` only if structural files/modules were added, renamed, or moved.
