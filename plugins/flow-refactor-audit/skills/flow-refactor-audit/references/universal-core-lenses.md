# Layer 1: Universal Core Lenses (17 Lenses — Any Language & Any Database)

Always apply these checks regardless of language (*Dart, TypeScript/JavaScript, Python, C#, Kotlin, Swift, Rust, Go*) or storage model (*Relational SQL, Document/NoSQL, Local Files, or Cloud APIs*). Load stack-specific overlays (`flutter-android-lenses.md` / `web-firestore-lenses.md`) on top when detected.

---

## Specialist A — Micro UI State, UX, Accessibility & Concurrency

- **Lens 1: Implicit State Machines & Dead-End UI**
  - Search view controllers, state stores, and screens for **2+ correlated booleans** (`isLoading` + `isSaving` + `isWorking` + `isBusy`), raw string status tags paired with nullable flags (`status == 'error'` + `notFound == true`), or dead flags/animations initialized but never triggered.
  - Check for **non-atomic sidecars**: a primary result wrapper (`AsyncValue`, `Result`, query hook) paired with mutable sibling fields (`isDayClosed`, `selectedFilter`, `items`) that still show old-selection values while loading.
  - Check **UI mutual exclusion & exit traps**: can success and error banners render simultaneously? Can a user close/dismiss a modal mid-save/mid-restore? Can a validation state block Save with no reachable UI action to clear it?
- **Lens 2: Async Races, Leaks & Double-Taps**
  - Check every Save, Submit, Delete, Import, Payment, Outbound Message, and Sync trigger for **missing re-entrancy locks** (double-clicks creating duplicate records or duplicate charges/messages).
  - Check fast tab/date/filter switches for **missing latest-wins guards** (`RequestGuard`, `AbortController`, request sequence token) where slow earlier responses overwrite newer selections.
  - Check startup async loads (`initState`, `useEffect`, constructors) for unawaited calls that let users act or save before keys/drafts finish loading (wiping stored keys or null-crashing).
  - Check **imperative modal spinner traps** (`showDialog` + `close/pop` inside `try` + `catch` risking double-popping the host screen).
  - Check **resource leaks & clobbering**: uncancelled timers, streams, event listeners, sockets, DB cursors/subscriptions; background sync overwriting active user typing.
- **Lens 11 (UI): Render & Client Resource Efficiency**
  - Flag disk I/O, network calls, heavy sorting/filtering, or uncached file-existence checks executing inside 60fps `build()` / render passes.
  - Flag broad state notifications causing whole-page rebuild cascades on high-frequency updates (timers, live sensors, keystrokes), plus un-disposed image/controller/file handles.
- **Lens 12: Accessibility & UX Consistency**
  - Check inconsistent controls (e.g., checkboxes masquerading as mutually exclusive radio buttons), missing semantic/ARIA labels on icon-only buttons, keyboard/Tab navigation & modal focus traps, missing safe/back navigation confirmation on unsaved drafts, and fixed pixel sizes breaking on small/watch/mobile screens.

---

## Specialist B — Shared Front Doors, Architecture Drift & Business Rules

- **Lens 17: Shared Code, Design System & "One Front Door Per Capability"**
  - **Design Tokens & UI Primitives**: Scan UI files for hardcoded colors (`#hex`, `rgb(...)`, `Color(0x...)`), inline font sizes/radii/shadows bypassing the central theme, and duplicate custom modals, banners, loading buttons, inputs, or empty states.
  - **7 Shared-Code Buckets**: Check whether any screen, script, or helper **bypassed an authoritative Front Door** to call an external SDK/API directly (SMS/Twilio, email, AI, HTTP `fetch`), run raw DB queries, format dates/timezones/phones/units ad-hoc, or duplicate auth/role predicates.
  - **Right-Sized Sharing**: Flag cross-app or cross-module utilities that belong in shared packages (e.g., `log_core` or `shared/`), while avoiding false positives where two distinct business workflows are appropriately decoupled rather than forced into a 20-prop mega-component.
- **Lens 7: Architectural Drift & Layer Boundaries**
  - Flag **competing architectural patterns** introduced across sessions (e.g., Screen A queries DB directly, Screen B uses a Repository, Screen C uses a Service, Screen D caches its own copy).
  - Flag circular imports, repositories/services importing UI components, UI widgets directly executing SQL/HTTP/file-system operations, business logic hidden inside `index.*`/`types.*` barrel files, or missing mechanical import/global boundary checks (recommend non-destructive **Scoped Ratchet** adoption in Phase 2 without breaking legacy builds on Day 1).
- **Lens 8: Business Rules & Workflow Consistency**
  - Trace critical domain rules (eligibility, pricing/totals, opt-out checks, closed-day locks, validation limits, permissions) across **every entry point** (UI forms, bulk CSV imports, background jobs, backend/Cloud Functions, admin scripts) to verify identical enforcement and one authoritative owner.
- **Lens 4: Monoliths, Duplication & Dead Code**
  - Identify source files exceeding **~400–500 LOC** mixing multiple responsibilities (note honestly as *Improvement Opportunity* unless causing active bugs), near-duplicate logic blocks, unreachable/commented-out code, and abandoned prototype/scratch scripts.
- **Lens 13: Configuration & Feature Lifecycle**
  - Flag hardcoded API endpoints/IDs/magic constants, split defaults differing between client constants, `.env` files, database configs, and backend functions, plus stale or dead feature flags.

---

## Specialist C — Data Integrity, Schema Evolution, Security & Resilience

- **Lens 3: Data Integrity & Multi-Layer Security Parity**
  - **Relational SQL** (*PostgreSQL, SQLite, MySQL, SQL Server, Supabase, Data Connect*): Multi-table writes missing ACID transactions; SQL `WHERE` / constraint predicates disagreeing with domain code predicates; Row-Level Security (RLS) / SQL auth missing or inconsistent with backend API authorization.
  - **Document / NoSQL** (*Firestore, MongoDB, DynamoDB*): Multi-document writes missing atomic batch/transaction protection (and distinguishing batches vs. interactive transactions when read-before-write consistency is needed); client security rules **plus** server/Admin/Cloud Function authorization checks (which bypass client rules!).
  - **Local Files / Desktop** (*JSON, CSV, SQLite files*): In-place file overwrites without atomic temp-file + rename; missing draft crash-recovery persistence.
- **Lens 9: Schema Evolution & Backward Compatibility**
  - **SQL**: Missing versioned migrations, destructive column/table drops without safe data migration or pre-migration backup (`SafeDatabaseOpener`), or speculative unused DB columns out of sync with domain models (1:1 parity check).
  - **NoSQL / Schemaless**: New code assuming newly added fields exist on older database documents (causing null/undefined crashes instead of safe defaults).
  - **Files & Backups / APIs**: Old backup/export files failing to restore after schema upgrades; client apps and deployed backend/Cloud Functions assuming incompatible payload versions.
- **Lens 5: Offline, Multi-Device & API Resilience**
  - Check external API integrations for rate-limit traps (e.g., public demo keys), missing timeouts, swallowed offline errors, and **non-idempotent retries** (retrying an HTTP/function call sending duplicate SMS/emails or creating duplicate payments).
  - Check multi-tab, multi-device, or offline-then-online workflows for split-brain overwrites, silent partial-progress loss, and mutable fallback side-channels on API services.
- **Lens 11 (DB / Cloud): Query, Index & Billing Efficiency**
  - **SQL**: N+1 query loops inside lists, missing indexes on foreign keys or hot filter/sort columns, fetching `SELECT *` for huge blobs unnecessarily.
  - **NoSQL / Cloud**: Unbounded collection queries without `limit` / pagination (runaway read/egress billing), missing composite indexes, redundant real-time listener attachments, or cascading triggers causing trigger loops.

---

## Specialist D — Regression Safety, Observability, Supply Chain & Ops/AX Readiness

- **Lens 10: Error Handling & Observability**
  - Hunt empty or silent `catch` blocks (`catch (e) {}`), raw stack traces exposed directly to end users, errors lacking contextual metadata, and external actions (SMS, email, AI calls, payments, imports) lacking structured logs, correlation IDs, or delivery audit trails.
- **Lens 14: Dependency & Supply-Chain Health**
  - Inspect manifest/lockfiles (`pubspec.yaml`, `package.json`, `requirements.txt`, `*.csproj`, `Cargo.toml`, Gradle) for unused packages, deprecated/unmaintained SDKs, conflicting versions, or overly broad permissions.
- **Lens 15: Testability & Regression Protection**
  - Identify critical business rules, data repositories, security rules, and backend functions that lack automated tests or tightly couple business logic to UI/OS globals so they cannot be unit-tested.
  - Flag any fragile module slated for refactoring that needs **characterization tests** written *before* splitting or rewriting it.
- **Lens 16: Operational Recovery & Change Safety**
  - Verify backup/restore procedures actually round-trip cleanly (secrets + data + tombstones), migration failures have a rollback/recovery path, and destructive admin/cleanup scripts enforce explicit environment confirmation before touching production data.
- **Lens 6: Production & Agent Readiness (`AX`)**
  - Check `.env` / secret management (zero private/admin keys shipped to client apps or committed to Git), release build configs (minification/R8, signing, permissions, background execution modes), and **AX Synchronization**: run the project's mechanical map check and quote its output (falling back to a hand path check on `docs/PROJECT_MAP.md` + `docs/maps/*.md` only if no mechanical check exists; flag missing automated checks), and verify `GEMINI.md` (**Screen ID Lookup Table** + **Shared Capabilities Registry**) and `DEBUG_SCREEN_ID_MAP.csv` match real code, routes, state unions, and Front Doors.
