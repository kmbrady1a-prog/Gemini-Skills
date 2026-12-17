# `docs/PROJECT_MAP.md` Template (`flow-project-map`)

> **Formatting & Budget Rules**: Keep `docs/PROJECT_MAP.md` under **~200 lines**. Use **1-line table rows only** (no prose paragraphs). Reflect **current truth only** (replace or delete stale paths immediately; never append changelog entries). Omit **Section 1 (UI Screens & Sub-Views)** cleanly on non-UI projects (CLI tools, backend APIs, libraries, or skill/doc repos).

---

```markdown
# Project Map & Smart Doc Index

> **Maintenance Guardrails (4 Rules)**: (1) Update **only** on structural changes (screens, notable sub-views, shared modules, specs). (2) Keep **1-line table rows** under **~200 total lines**. (3) **Current truth only**—replace or delete stale rows instead of appending history. (4) Every listed path must exist on disk.

<!-- UI APPLICATIONS ONLY: Delete Section 1 completely for non-UI projects. -->
## 1. UI Screens & Sub-Views (`SCR-001` Standard)

*Standard top-level IDs use `SCR-001`, `SCR-002`, … Screen-owned cards/modals/sheets are listed under their parent screen's `Sub-Views` column so they require no visible debug numbers. Complex standalone modals may optionally use child IDs like `SCR-006.1`. Multi-screen components live once in Section 2.*

| Screen ID | Name | Primary UI File | Logic / Data File(s) | Sub-Views (Cards / Modals) | Related Spec |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `SCR-001` | `<Screen Name>` | `<path/to/screen>` | `<path/to/state_or_service>` | `<Card Name (path/to/card)>` | `<docs/specs/...md or —>` |

---

## 2. Shared "Front-Door" Modules & Components

*Centralized services (auth, database/API, state, theme, utilities) and shared UI cards/dialogs reused across multiple screens. Reuse these instead of creating duplicate logic.*

| Module / Component | File Path | Purpose / Reuse When... |
| :--- | :--- | :--- |
| `<Module Name>` | `<path/to/file>` | `<1-line summary of when an agent should open or reuse this>` |

---

## 3. Smart Doc Index

*Read a specification or guide **ONLY** when its trigger matches the active task. Favor evolving one living spec per app or feature area in place (immutable IDs + Revision History); move retired/superseded specs to `docs/specs/archive/`.*

| Doc Path | 1-Line Summary | Read ONLY When... |
| :--- | :--- | :--- |
| `<docs/specs/example-requirements.md>` | `<What this spec defines>` | `<Specific task/feature trigger to open this doc>` |
| `docs/lessons.md` | Escaped-bug lessons and prevention rules *(include once created)* | Debugging or planning |
| `docs/FLOW_STATUS.md` | On-demand skill pass ledger, project profile overrides & waivers *(include once created)* | Checking release readiness, running Health Check, or stamping a completed sweep |
```
