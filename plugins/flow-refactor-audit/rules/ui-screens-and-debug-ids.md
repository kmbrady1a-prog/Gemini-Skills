---
trigger: model_decision
description: "Apply when creating or editing UI screens, modals, feedback banners, render loops, or DebugScreenId overlays."
---

# UI Screen State, Render Hygiene & `DebugScreenId` Sync (`flow-refactor-audit`)

- **Atomic Snapshots & Controls**: View controllers expose one atomic immutable snapshot (never stale sibling fields while loading). Keep feedback banners mutually exclusive and disable Close/Dismiss while destructive or restore writes are in flight.
- **Render & Input Hygiene**: Never run disk I/O, network calls, or heavy compute inside 60fps `build()`/render loops, and never let background sync overwrite active user text input.
- **Visible `DebugScreenId` & Map Sync**: For UI applications (unless explicitly exempted in project `GEMINI.md`), wrap every top-level screen (`SCR-001`+) and complex standalone modal in a shared `DebugScreenId` (or stack-equivalent) overlay marker styled with a **red background and bright white text**, shown in **development builds only** (`kDebugMode`, `__DEV__`, `NODE_ENV !== 'production'`, or dev build flag) and automatically hidden in production (a Settings toggle is opt-in only for projects testing on production-style beta builds), and keep `docs/PROJECT_MAP.md` (and `GEMINI.md` if needed) synchronized in the same task.
