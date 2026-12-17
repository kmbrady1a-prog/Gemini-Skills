# Layer 1: Universal Red-Team Security Lenses (Any Language & Any Storage)

> **Open-Source Attribution**: Adapted from `addyosmani/agent-skills` (`agents/security-auditor.md`, `skills/security-and-hardening/SKILL.md`, and `skills/doubt-driven-development/SKILL.md`, MIT License) and tailored for attacker-mindset red-team auditing across all languages and storage models.

**Attacker-Mindset Framing**: Assume every trust boundary is hostile and the author was overconfident. Try to **disprove** that a control works rather than validating happy paths. Follow **Doubt-Driven** discipline: pass fresh-context reviewers the code/contract and ask *"how can an attacker break or bypass this?"*—never ask *"is this secure?"*.

Load auto-detected Layer 2 overlays (`web-firebase-security-overlay.md` and/or `android-flutter-security-overlay.md`) alongside these lenses when applicable.

**Embedded Mode 3 Risk-Zone Attacker Checklists**: When `/flow-spec-check` Mode 3 runs on a `reliability-loop.md` § Risk zones diff, pass **only** the matching section(s) below + matching Layer 2 overlay section (strip builder reasoning):
- **Auth / login / sessions / permissions**: `Red-Team 1` (Access Control, Admin Bypass, Auth/Session) + Web §1–2 / Android §2–3
- **Security rules (`firestore.rules`, `storage.rules`)**: Web §1 (+ `firebase-security-rules-auditor`) + `Red-Team 1` (Admin Bypass)
- **Payments / billing / outbound email, SMS, notifications**: `Red-Team 1` (Webhooks, Replay/Race) + `Red-Team 3` (Wallet-Drain/DoS) + Web §2, §4
- **DB schema / migrations / user-data deletion**: `Red-Team 1` (IDOR/Access) + `Red-Team 2` (Injection, Path Traversal/Destructive Paths, Privacy/Deletion) + Android §1
- **Secrets / `.env*` / deploy config**: `Red-Team 3` (Secrets, Client Keys) + `Red-Team 2` (Headers/CORS) + Web §3 / Android §1, §4

---

## Red-Team 1: Auth, Access Control & Business-Logic Abuse

- **Broken Access Control & IDOR (OWASP A01)**:
  - Does every endpoint, Cloud Function, RPC, or query verify **resource ownership or tenant/role membership**—not merely that the caller is logged in (`auth != null`)?
  - Can an attacker swap an `id`, `userId`, `orgId`, `accountId`, or `docId` parameter in URL, query, body, or route state to read/modify/delete another user's record?
  - Are admin/staff/moderator checks enforced server-side on **every** privileged route and background action, rather than hidden only in client UI?
- **Server / Admin SDK Rule Bypass**:
  - Backends, Cloud Functions, cron jobs, and admin scripts using Admin SDK / service-role keys **bypass database security rules (RLS / Firestore Rules) completely**. Verify every privileged server entry point enforces its own explicit auth, role, and ownership checks.
- **Authentication, Session & Token Hygiene**:
  - Are passwords hashed with `bcrypt` (>=12 rounds), `scrypt`, or `argon2`? Are password reset / magic-link tokens cryptographically random, single-use, and short-lived?
  - Do web sessions use `httpOnly`, `secure`, and `sameSite: 'lax' | 'strict'` cookies with bounded `maxAge`, rather than storing bearer/refresh tokens in `localStorage`?
  - Do OAuth flows enforce PKCE and `state` validation? Are redirect/callback URLs validated against an explicit allowlist (preventing open redirect token theft)?
- **Webhook & Third-Party Signature Forgery**:
  - Do payment, SMS, email, or automation webhooks (Stripe, Twilio, GitHub, etc.) verify HMAC/cryptographic signatures using the **raw request body** and constant-time comparison before trusting the payload?
- **Replay, Race Conditions & Business-Logic Abuse**:
  - Can an attacker race concurrent requests (double-tap, parallel `curl`) to double-spend credits, redeem a one-time promo/coupon twice, bypass inventory/capacity limits, or bypass rate limits (TOCTOU)?
  - Are multi-step flows (checkout, approval, state transitions) validated server-side so an attacker cannot skip steps or submit negative quantities/prices?

---

## Red-Team 2: Injection, Input Boundaries & AI/API Safety

- **Injection Vectors (SQL, NoSQL, OS Command, Template, LDAP)**:
  - Trace all untrusted input (HTTP params, headers, webhooks, job payloads, filenames, another process's CLI/env, and **LLM output**) to database queries (`SELECT`/ORM raw queries, NoSQL `$where`/operator objects) and shell/process spawns (`exec`, `spawn` with `shell: true`). Require parameterized queries and argument arrays (`shell: false`).
- **XSS & Unsafe HTML/DOM Sinks**:
  - Hunt `innerHTML`, `outerHTML`, `document.write`, `dangerouslySetInnerHTML`, `v-html`, `eval()`, `new Function()`, and `javascript:`/`data:` URLs rendered in `<a href>` or `<iframe src>`. Require framework auto-escaping or strict allowlist sanitization (e.g., DOMPurify) + CSP.
- **SSRF (Server-Side Request Forgery)**:
  - For any server-side `fetch`/HTTP request using a user-supplied or imported URL (webhooks, link previews, image proxies, URL imports): verify scheme/host allowlists, resolve **all** DNS records, block loopback/private/link-local (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, `::1`, `fc00::/7`), disable redirects, and guard against DNS-rebinding TOCTOU.
- **Path Traversal & Destructive Derived-Path Operations**:
  - For file reads, downloads, zip/archive extraction ("Zip Slip"), or file delete/move/overwrite calls driven by input/config/payload paths: require symlink resolution (`realpath`), verification under an **allowlisted root** (at least one level below root), and pre-operation ownership evidence. Never fall back to a broader default path on refusal.
- **File Uploads & CSV / Spreadsheet Formula Injection**:
  - Are uploads restricted by explicit MIME allowlist, file size cap, **magic-byte/content inspection** (never extension alone), randomized storage keys, and non-executable serving (`Content-Disposition: attachment`, separate origin/bucket)?
  - Do CSV/Excel exports neutralize leading `=`, `+`, `-`, `@`, `\t`, `\r` cells to prevent spreadsheet formula injection?
- **AI / LLM Security (OWASP Top 10 for LLM Applications 2025)**:
  - **Untrusted Model Output (LLM05)**: Is LLM output ever passed into `eval`, SQL, shell commands, `innerHTML`, or file paths without schema parsing and output encoding?
  - **Prompt Injection & System-Prompt Boundary Illusion (LLM01)**: Can untrusted user text, fetched URLs, or uploaded PDFs hijack instructions? Are permissions enforced in code rather than relying on the system prompt?
  - **Sensitive Data / Cross-Tenant Leakage (LLM02, LLM07, LLM08)**: Are secrets, PII, or other tenants' RAG embeddings/documents kept out of the prompt context window?
  - **Excessive Agency (LLM06)**: Are AI tool/function calls least-privilege, argument-validated, and gated by explicit user confirmation for destructive/external actions?
- **Security Headers, CORS, Error Leaks & Privacy**:
  - Check CORS (`Access-Control-Allow-Origin: *` paired with `Allow-Credentials: true`, or reflecting arbitrary `Origin`), missing CSP/HSTS/`X-Content-Type-Options`/`X-Frame-Options`, stack traces/SQL errors returned to clients, and PII logged or retained without stated purpose, TTL, or end-to-end deletion (including caches/backups).

---

## Red-Team 3: Secrets, Supply Chain & Wallet-Drain / DoS Abuse

- **Secrets in Code, Env & Git History**:
  - Hunt hardcoded API keys, service-account JSONs, private keys (`BEGIN RSA/EC/PRIVATE KEY`), webhook secrets, and database URLs with credentials in source files, build configs, test fixtures, or tracked `.env*` files.
  - Check recent and historical Git commits (`git log -p` / staged diffs) for leaked credentials—**a secret committed to a remote is compromised immediately; rotate first, then purge history**.
  - **Never print raw secrets in reports**—always redact to prefix/last-4 only.
- **Client-Exposed Privileged Keys**:
  - Verify server-only keys (Twilio Auth Tokens, Stripe secret keys, Firebase Admin credentials, server LLM keys) are never bundled into client apps (`VITE_*`, `REACT_APP_*`, `NEXT_PUBLIC_*`, Dart `--dart-define` secrets, Android `BuildConfig`/strings).
- **Dependencies & Supply-Chain Integrity**:
  - Check for competing lockfiles at a single installation boundary, unpinned package managers, unreviewed `postinstall`/`install` lifecycle scripts, newly added or typosquatted packages, and known reachable Critical/High CVEs via the native lockfile audit (`npm audit`, `pip-audit`, `dotnet list package --vulnerable`, etc.).
- **Wallet-Drain, Billing Exhaustion & DoS Abuse (LLM10 / Cloud Abuse)**:
  - Check paid or metered capabilities (SMS/Twilio, email, LLM/AI inference, image/video generation, expensive DB aggregations, PDF/export rendering):
    - Are endpoints protected by authentication, per-user/IP **rate limiting** (backed by a shared store like Redis/Firestore when multi-instance or serverless—never in-memory only), **token/cost/size quotas**, and bot/app attestation (e.g., Firebase App Check) where appropriate?
    - Are auth/login/OTP/reset endpoints strictly rate-limited (e.g., ~10 attempts per 15 min) against brute-force and SMS-pumping attacks?
    - Are database queries bounded (`limit`/pagination, max page size), uploads size-capped, and regexes safe from catastrophic backtracking (ReDoS)?
