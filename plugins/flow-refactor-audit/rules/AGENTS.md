# Architectural & Shared-Code Guardrails (`flow-refactor-audit`)

Universal Layer 1 invariants (workspace `GEMINI.md` Layer 3 overrides win when declared). Topic details load on demand via `model_decision` rules.

1. **Law 1 — One Front Door & Reuse**: UI views handle layout/interactions only—no raw external APIs, DB queries, OS bridges, inline domain math, or magic visual constants in screens. Consult `docs/PROJECT_MAP.md` (`GEMINI.md` / shared packages) before adding helpers; extract duplicates on second use ("Rule of Two") and register new Front Doors in `docs/PROJECT_MAP.md`.
2. **Law 2 — Explicit State**: Past a 2-state toggle, refactor to explicit discriminated state unions (`sealed class`, `enum`, TS `status` union) with exhaustive handling—never bolt on extra booleans or nullable sidecars.
3. **Law 3 — Async Safety & Observability**: Guard Save, Submit, Delete, Import, Outbound Message, and Sync against double-taps and out-of-order races (`RequestGuard`, `AbortController`, serial queues, idempotency keys). Drive loading spinners declaratively from state (no imperative modal dialogs). Cancel timers, streams, and listeners on dispose/unmount; never swallow errors in empty `catch` blocks.
4. **Law 4 — Data & Multi-Layer Security Parity**: Enforce auth/ownership server- or DB-side (never UI-only). Use storage-appropriate atomicity, guard loaders for older schemaless records, and delegate `firestore.rules` edits to `firestore-rules-author`.
5. **Law 5 — Modularity & Behavior Preservation**: Split files before >400–500 lines. Never rewrite working code purely for style; add characterization tests before splitting fragile logic.
