# `GEMINI.md` Templates (`flow-project-map`)

Keep `GEMINI.md` strictly concise (**~100–120 lines max**). Store detailed screen, module, and spec routing tables in `docs/PROJECT_MAP.md` rather than duplicating them here.

---

## 1. Full Starter Template (New or Unconfigured Project)

```markdown
# <Project Name>

## Project Overview
- **What it is**: <1–2 sentence plain-language summary of the app/repo and primary users.>
- **Tech Stack & Platform**: <Framework, language(s), state management, database/backend, target platforms.>

## Architectural Golden Rules
- **Shared Front Doors**: <Key rule, e.g., "All auth and DB writes must go through `src/services/api.ts` — never duplicate raw client calls inside UI widgets.">
- **Boundaries & Conventions**: <Core folder/layer rules, naming standards, test expectations.>
- **Project-Specific Guardrail Overrides**: <Optional Layer 3 exceptions or additions to the universal global Architectural Guardrails (e.g., platform-specific rules or exempting public marketing pages from `DebugScreenId`).>
- **Prohibited Shortcuts**: <Things agents must never do in this repo.>

## Done means… *(Editable project copy; extends the suite's Standing Definition of Done)*
- Checks green through the save guard
- Acceptance tests pass
- No suppressions or stubs
- Empty, loading, and error states handled
- Map synced (`docs/PROJECT_MAP.md`)
- Working checkpoint saved (if Git is set up)

<!-- Include the Screen ID section below ONLY for UI applications; omit cleanly on CLI/backend/doc repos. -->
## Screen ID Convention (`SCR-001`+) & `DebugScreenId`
- Top-level screens use standardized IDs (`SCR-001`, `SCR-002`, …).
- **Visible `DebugScreenId` Wrapper**: Wrap every top-level screen (and any complex standalone `SCR-xxx.1` modal) in the shared `DebugScreenId` (or stack-equivalent) overlay marker styled with a **red background and bright white text**, shown in **development builds only** (`kDebugMode`, `__DEV__`, `NODE_ENV !== 'production'`, or dev build flag) and automatically hidden in production (Settings toggle is opt-in only for production-style beta builds, unless exempted under *Project-Specific Guardrail Overrides* above).
- Screen-owned cards, modals, and bottom sheets live under their parent screen's row in `docs/PROJECT_MAP.md` (no visible ID needed on minor cards; optional `SCR-001.1` only for complex standalone modals).
- Shared cards/dialogs used across multiple screens live once under **Shared "Front-Door" Modules & Components** in `docs/PROJECT_MAP.md`.

## Low-Token Search Discipline & Routing
1. **Check `docs/PROJECT_MAP.md` FIRST** before listing directories, running broad codebase greps, or opening docs in `docs/specs/` (except active `/flow-debug` error-anchor lookups or bounded live probes).
2. Jump straight to the mapped Screen ID, sub-view, or shared module path listed in `docs/PROJECT_MAP.md`.
3. Open a spec in `docs/specs/` **only** when its `"Read ONLY When..."` trigger in the **Smart Doc Index** matches your current task.
4. Auto-update `docs/PROJECT_MAP.md` **only** on structural changes (new/renamed/deleted screens, notable sub-views, shared modules, or specs)—using 1-line table rows, current truth only, verified disk paths, and staying under ~200 lines.
```

---

## 2. Non-Destructive Merge Block (When `GEMINI.md` Already Exists)

When onboarding a repository that already has a `GEMINI.md`, **preserve all existing user-authored rules verbatim**. Append only the missing routing/discipline section below (plus the `## Done means…` block above if absent, and Screen ID convention if needed), and check that the combined file stays compact (target <= ~120 lines; if already larger, avoid bloating it further).

```markdown
---

## Low-Token Search Discipline & Project Map (`flow-project-map`)
1. **Consult `docs/PROJECT_MAP.md` FIRST** before running broad directory listings, codebase-wide greps, or opening files in `docs/specs/` (except active `/flow-debug` error-anchor lookups or bounded live probes).
2. Resolve Screen IDs (`SCR-001`+), parent-owned sub-views (cards/modals), and shared "Front-Door" modules directly from `docs/PROJECT_MAP.md`.
3. Open specs in `docs/specs/` **only** when their `"Read ONLY When..."` trigger in the **Smart Doc Index** matches your task.
4. Keep `docs/PROJECT_MAP.md` current automatically **only** on structural changes (new/renamed/deleted screen, sub-view, shared module, or spec): use 1-line table rows, replace/remove stale rows (current truth only), verify paths exist on disk, and keep the map <= ~200 lines.
```
