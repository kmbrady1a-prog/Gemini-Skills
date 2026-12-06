---
trigger: model_decision
description: "Apply when modifying SQL schemas or migrations, Firestore/NoSQL queries, batches, transactions, security rules, or local file/backup persistence."
---

# Storage Integrity & Multi-Layer Security Parity (`flow-refactor-audit`)

- **Relational SQL**: Wrap multi-table writes in ACID transactions; keep schema and domain models 1:1; version migrations with pre-migration backups and backward-compatible loaders; index foreign keys/hot filters; align SQL `WHERE` predicates with in-memory domain predicates; pair RLS with backend auth checks.
- **Document / NoSQL (Firestore, MongoDB, DynamoDB)**: Choose atomic batches vs. interactive transactions intentionally; guard against older schemaless records missing new fields; bound queries (`limit`/pagination) and maintain composite indexes; sync security rules in the same task (always delegating `firestore.rules` edits to `firestore-rules-author`) **and** independently enforce role/ownership checks in Cloud Functions / backend APIs.
- **Local Files / Desktop / External APIs**: Write via atomic temp-file + rename; include format version headers, backward-compatible loaders, and full draft recovery where workflows must survive restarts.
