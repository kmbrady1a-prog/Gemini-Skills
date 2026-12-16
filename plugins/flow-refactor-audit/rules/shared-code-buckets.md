---
trigger: model_decision
description: "Apply when creating or refactoring shared modules, theme tokens, UI primitives, outbound gateways, repositories, auth helpers, domain calculators, parsers, or formatters."
---

# Shared-Code Buckets & Registry Reuse (`flow-refactor-audit`)

Centralize shared capabilities across these 7 buckets and register new Front Doors in `docs/PROJECT_MAP.md` in the same task:

1. **Design Tokens, Theme & Shared UI Primitives**: Brand/semantic colors, typography, spacing, shared modals/dialogs, banners, buttons, inputs, and empty/loading/error states live in one central `theme/` + `shared/` location.
2. **Outbound Gateways**: Route every external action (AI, email, SMS, push, payments, REST APIs) through a single gateway enforcing opt-outs, rate limits, timeouts, retries/idempotency, and audit logging.
3. **Data Access Repositories / Stores**: One authoritative repository/store per domain entity owns queries, timestamps, soft-deletes, batching, and sync triggers.
4. **Auth, Roles & Permissions**: Evaluate via shared helpers and always enforce server/database-side (never UI-only).
5. **Domain Math, Validation & Business Policies**: Keep formulas, eligibility rules, and validation in shared pure modules so UI, exports, jobs, and backend never disagree.
6. **Import, Export, Backup & Parsing Pipelines**: Centralize parsers, encrypted backup envelopes, and schema migrators.
7. **Device/OS Bridges, Formatters & Concurrency Guards**: Centralize date/timezone/currency/unit formatters, mic/camera/sensor bridges, and concurrency primitives.

Always consult `docs/PROJECT_MAP.md` (and `GEMINI.md` / shared packages) before creating new helpers, promote duplicated UI or logic on second use ("Rule of Two"), and enforce Front-Door import/global boundaries mechanically (using a non-destructive **Scoped Ratchet** on brownfield repos).
