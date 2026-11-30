# Security Audit Report Template (`security_audit_report.md`)

Write `<appDataDir>/brain/<conversation-id>/security_audit_report.md` (`UserFacing: true`, `RequestFeedback: false`) using this structure:

```markdown
# Security Audit & Threat Assessment — <Project / Feature Name>

> [!NOTE]
> **Read-Only Security Assessment Completed**: Zero workspace files were modified during this audit, and all active checks ran strictly against local source code, localhost, or local emulators (never live production or external hosts).
> - **Audit Mode**: `Mode 1: Design Threat Model` | `Mode 2: Targeted Red-Team Check` | `Mode 3: Full Pre-Launch Red-Team Audit`
> - **Detected Stack & Storage**: `<Language(s) / Framework(s)>` + `<SQL / NoSQL / Local Files / Cloud APIs / AI-LLM>`
> - **Active Lenses & Overlays**: `Universal Red-Team Lenses` + `<Web/Firebase Overlay / Android/Flutter Overlay / firebase-security-rules-auditor>`

---

## 1. Executive Risk Summary

| Metric | Value |
| :--- | :--- |
| **Overall Release Readiness** | `Block Release (Critical/High Found)` / `Fix Before Launch` / `Acceptable Risk` |
| **Critical Findings** | `<count>` |
| **High Findings** | `<count>` |
| **Medium Findings** | `<count>` |
| **Low / Info Findings** | `<count>` |

**Plain-English Bottom Line**: `<2–3 sentences summarizing the biggest real-world security exposures and what must be fixed before shipping.>`

---

## 2. Attack-Surface Map

| Entry Point / Boundary | Trust Boundary Crossed | Assets at Risk | Current Controls | Status |
| :--- | :--- | :--- | :--- | :--- |
| `<e.g., POST /api/webhook or onCall fn>` | `<Internet -> Backend / Admin SDK>` | `<Billing state, PII, SMS quota>` | `<e.g., Auth check present, no role check>` | `Exposed` / `Protected` |
| `<e.g., firestore.rules /users/{uid}>` | `<Client SDK -> Firestore>` | `<User profile, role flags>` | `<e.g., Owner check, missing field allowlist>` | `Exposed` / `Protected` |

*(Include a Mermaid `flowchart TD` diagram of entry points and trust boundaries for Mode 1 Threat Models and Mode 3 Full Audits.)*

---

## 3. Prioritized Findings Matrix

> [!TIP]
> **Classification Guide**:
> - `Exploitable Defect`: Confirmed vulnerability with a clear local code path an attacker can abuse right now.
> - `Probable Risk`: Missing defense-in-depth, race window, or assumption likely to fail under edge inputs or future changes.
> - `Hardening Opportunity`: Proactive defense-in-depth improvement with low immediate exploitability.

| ID | Classification | Severity | Likelihood | Effort | Primary `file:line` | Plain-English Impact |
| :- | :--- | :-: | :-: | :-: | :--- | :--- |
| `SEC-001` | `Exploitable Defect` | **Critical** | `High` | `S` | [file.ext](file:///path#L10-L35) | `<Plain-English what an attacker can steal, alter, or drain>` |

---

## 4. Detailed Evidence & Exploit Cards

### `SEC-001`: `<Short Vulnerability Title>` (`Critical` · `Exploitable Defect` · Likelihood `High` · Effort `S`)
- **Lens / Overlay**: `<Red-Team 1/2/3 + Stack Overlay>`
- **Verified Evidence**: [file.ext](file:///path#L10-L35) — `<Exact observed code, missing check, or rule condition; redact any secret values>`
- **Attack Scenario**:
  1. `<Step 1: Attacker obtains/sends ...>`
  2. `<Step 2: Server/rule/UI fails to verify ...>`
  3. `<Step 3: Resulting compromise or abuse>`
- **Real-World Impact**: `<Plain-English consequence: cross-user data breach, admin takeover, arbitrary file read, or SMS/AI billing drain>`
- **Recommended Fix**: `<Specific code/rule/config change; note firestore-rules-author delegation if firestore.rules is affected>`
- **Negative Verification Test ("Prove-It" Test)**: `<Exact unit, API, or local Firestore Emulator test proving this attack returns 401/403/permission-denied/validation error>`

---

## 5. Automated Local Scan Results

| Local Check | Command / Scope | Outcome | Summary (Secrets Redacted) |
| :--- | :--- | :--- | :--- |
| **Dependency CVE Audit** | `<e.g., npm audit --omit=dev / pip-audit>` | `Passed` / `Issues Found` / `Skipped` | `<Counts of reachable Critical/High CVEs or reason skipped>` |
| **Secret & Git-History Scan** | `<Local pattern scan across source & git log>` | `Clean` / `Leaks Found` / `Skipped` | `<Files/commits flagged with values redacted>` |
| **Local Emulator Rules Tests** | `<e.g., firebase emulators:exec ...>` | `Passed` / `Failed` / `Skipped` | `<Pass/fail counts or why skipped>` |

---

## 6. Skipped / Incomplete Lenses & Coverage Gaps

- `<List "None — all planned lenses and local checks completed" OR list every failed, timed-out, or skipped subagent lens, uninspected directory, or unavailable local tool explicitly.>`

---

## 7. Previously Accepted / Deferred Risks (`docs/security-history.md`)

- `<List "None recorded" OR list previously accepted SEC-xxx risks respected under docs/security-history.md with rationale and review date (flagging any that worsened or expired).>`
```
