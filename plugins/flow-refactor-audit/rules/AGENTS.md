# Architectural & Shared-Code Guardrails (`flow-refactor-audit`)

Universal Layer 1 invariants (Single Source of Truth) applying across all languages, UI frameworks, and storage models. Project-specific rules or intentional exceptions in a workspace's `GEMINI.md` (Layer 3) take precedence when explicitly declared; stack-specific details live in on-demand stack overlays (Layer 2).

## Law 1: "One Front Door Per Capability" & Registry Reuse
1. **No Raw Plumbing in UI Views / Screens**: Screens and views coordinate layout and user interactions *only*. Never invoke external SDKs/APIs (HTTP `fetch`, AI, SMS/email, payments), raw DB queries (`SQLite`, `Firestore`, SQL clients), raw OS/hardware bridges, inline domain formulas, or hardcoded visual magic values (`#hex`, `rgb(...)`, `Color(0x...)`, ad-hoc spacing) directly inside UI screens.
2. **Centralize Across 7 Shared-Code Buckets**:
   - **Design Tokens, Theme & Shared UI Primitives**: Brand/semantic colors, typography, spacing, shared modals/dialogs, banners, buttons, inputs, and empty/loading/error states live in one central `theme/` + `shared/` location.
   - **Outbound Gateways**: Route every external action (AI, email, SMS, push, payments, REST APIs) through a single gateway enforcing opt-outs, rate limits, timeouts, retries/idempotency, and audit logging.
   - **Data Access Repositories / Stores**: One authoritative repository/store per domain entity owns queries, timestamps, soft-deletes, batching, and sync triggers.
   - **Auth, Roles & Permissions**: Evaluate via shared helpers and always enforce server/database-side (never UI-only).
   - **Domain Math, Validation & Business Policies**: Keep formulas, eligibility rules, and validation in shared pure modules so UI, exports, jobs, and backend never disagree.
   - **Import, Export, Backup & Parsing Pipelines**: Centralize parsers, encrypted backup envelopes, and schema migrators.
   - **Device/OS Bridges, Formatters & Concurrency Guards**: Centralize date/timezone/currency/unit formatters, mic/camera/sensor bridges, and concurrency primitives.
3. **Consult → Reuse → Register**: Check `docs/PROJECT_MAP.md` (and `GEMINI.md` / shared packages) before creating new helpers. Promote duplicated UI or logic on second use ("Rule of Two"), and register new shared Front Doors in `docs/PROJECT_MAP.md` in the same task.

## Law 2: Evolve, Don't Bolt On & Zero Implicit State Machines
1. **Pivot Refactoring**: When a requirement pushes a module past a simple 2-state toggle, refactor its state cleanly in the current task rather than bolting on extra `bool` flags, nullable sidecars, or post-`await` mutable getters.
2. **Explicit Tagged / Discriminated State Unions**: Represent >2-state lifecycles with native discriminated unions or enums with exhaustive handling (Dart/Kotlin `sealed class`/`enum`, TypeScript `status` union / `useReducer`, Python/C#/Rust tagged enums/records).
3. **Atomic Snapshots & Mutually Exclusive Controls**: View controllers expose one atomic immutable snapshot (never stale sibling fields while loading). Keep feedback banners mutually exclusive and disable Close/Dismiss while destructive or restore writes are in flight.

## Law 3: Async Concurrency, Performance & Observability
1. **Re-Entrancy, Double-Tap & Race Protection**: Guard every Save, Submit, Delete, Import, Outbound Message, and Sync trigger against double-clicks, overlapping callbacks, retries, and stale out-of-order completions (latest-wins tokens like `RequestGuard`/`AbortController`, serial queues/locks, idempotency keys, or busy-phase guards).
2. **No Imperative Loading Dialog Traps**: Ban imperative modal spinner dialogs (`showDialog` + `Navigator.pop` inside `try`/`catch`) that can double-pop the host screen; drive loading spinners declaratively from state.
3. **Deterministic Cleanup, Render Hygiene & Observability**: Always cancel/unsubscribe timers, streams, hardware sessions, and live listeners on dispose/unmount. Never run disk I/O, network calls, or heavy compute inside 60fps `build()`/render loops. Never let background sync overwrite active user text input. Never swallow errors in empty `catch` blocks; preserve structured error context and audit logs.

## Law 4: Data Integrity, Schema Evolution & Multi-Layer Security Parity
- **Relational SQL**: Wrap multi-table writes in ACID transactions; keep schema and domain models 1:1; version migrations with pre-migration backups and backward-compatible loaders; index foreign keys/hot filters; align SQL `WHERE` predicates with in-memory domain predicates; pair RLS with backend auth checks.
- **Document / NoSQL (Firestore, MongoDB, DynamoDB)**: Choose atomic batches vs. interactive transactions intentionally; guard against older schemaless records missing new fields; bound queries (`limit`/pagination) and maintain composite indexes; sync security rules in the same task (always delegating `firestore.rules` edits to `firestore-rules-author`) **and** independently enforce role/ownership checks in Cloud Functions / backend APIs.
- **Local Files / Desktop / External APIs**: Write via atomic temp-file + rename; include format version headers, backward-compatible loaders, and full draft recovery where workflows must survive restarts.

## Law 5: Modularity Ceiling, Behavior Preservation & `DebugScreenId` Sync
1. **File-Size Ceiling (~400–500 Lines)**: Proactively split growing files before they become >500-line monoliths (focused sub-views, pure calculators, parsers, hooks).
2. **Preserve Behavior**: Do not rewrite working modules solely for aesthetics; add characterization tests before splitting fragile or under-tested logic.
3. **Visible `DebugScreenId` & Map Sync**: For UI applications (unless explicitly exempted in project `GEMINI.md`), wrap every top-level screen (`SCR-001`+) and complex standalone modal in a shared `DebugScreenId` (or stack-equivalent) overlay marker whose visibility is controlled by a Settings toggle, and keep `docs/PROJECT_MAP.md` (and `GEMINI.md` / legacy lookup tables if present) synchronized in the same task.

## Law 6: Day-0 Greenfield Foundation
Before building Feature #1 in a new repo, establish:
1. Git + `.gitignore` blocking secrets, `.env*`, and build/cache artifacts.
2. Strict compiler, typechecker, and linter settings (`0` warnings baseline).
3. Central `theme/` + `shared/` primitives (including `DebugScreenId` + Settings toggle for UI apps).
4. `GEMINI.md` + `docs/PROJECT_MAP.md` initialized via `/flow-project-map`.
5. Clear `dev` vs. `prod` secret separation and tested backup/recovery skeleton.
