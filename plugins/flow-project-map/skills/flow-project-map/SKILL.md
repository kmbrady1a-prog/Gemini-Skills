---
name: flow-project-map
description: >-
  Use when initializing a new project workspace, onboarding onto an unmapped
  repository, or auditing stale paths and screen/module registries in project
  documentation (/flow-project-map)
---

# Flow Project Map (`/flow-project-map`)

Establish and maintain a compact **2-file Project Context Kit** (`GEMINI.md` + `docs/PROJECT_MAP.md`) so independent task conversations orient quickly without blind codebase wandering or rereading unrelated documentation.

---

## Step 0: Workspace Precondition

Check `<user_information>` for an active project workspace folder:
- **No active workspace open**: Stop and ask the user to open a project workspace folder first.
- **Active workspace open**: Proceed to **Step 1**.

---

## Step 1: Detect Operating Mode

Inspect the workspace root (`GEMINI.md`, `docs/PROJECT_MAP.md`, and directory contents) and route to the matching mode:

1. **Mode 3 — Health Check / Prune (Audit)**:
   - User explicitly asks for a health check, audit, prune, refresh, or cleanup — **or** both `GEMINI.md` and `docs/PROJECT_MAP.md` already exist and need verification.
2. **Mode 1 — New Project Scaffold**:
   - Workspace is empty or freshly initialized (no substantive source code or specs yet) and lacks the Context Kit.
3. **Mode 2 — Existing Project One-Time Scan**:
   - Workspace contains existing source code and/or documentation (`docs/`, `README.md`, etc.), and is missing `docs/PROJECT_MAP.md` (or `GEMINI.md` lacks routing rules).

*(If user intent is ambiguous when files already exist, briefly confirm whether they want a Health Check / Prune or a fresh scan.)*

---

## Mode 1: New Project Scaffold

1. Read [gemini-template.md](references/gemini-template.md) and [project-map-template.md](references/project-map-template.md).
2. Determine if the project is a **UI application** or a **non-UI project** (CLI, backend, library, or docs/skills repo):
   - Infer from existing manifest/files if present (`pubspec.yaml`, `package.json`, `AndroidManifest.xml`, etc.), or ask the user one quick question if the folder is completely empty.
3. Ask the user (only if missing/unknown) for a 1–2 sentence project summary and intended tech stack so starter entries aren't generic placeholders.
4. Create `GEMINI.md` (non-destructively merging if one already exists) and `docs/PROJECT_MAP.md` (creating `docs/` automatically):
   - Keep **Section 1: UI Screens & Sub-Views (`SCR-001` Standard)** for UI apps; omit Section 1 completely for non-UI projects.
5. Read [slice-0-checklist.md](references/slice-0-checklist.md) and include a tailored **Slice #0: Golden Skeleton** checklist (omitting UI-only items for non-UI projects)—delegating deterministic Map Freshness & Mechanical Front-Door Boundary check creation to Slice #0 so `/flow-plan` bundles missing items as **Phase 0** inside Cycle 1 using [mechanical-checks.md](references/mechanical-checks.md).
6. Present clickable links to `GEMINI.md` and `docs/PROJECT_MAP.md`, note that the automatic global rule keeps the map updated on structural changes going forward, and end with the `Next Steps` & Session Hygiene block below.

---

## Mode 2: Existing Project One-Time Scan

Pay the discovery token cost **once** so future independent task conversations don't have to:

1. **Read templates first**: Read [gemini-template.md](references/gemini-template.md) and [project-map-template.md](references/project-map-template.md).
2. **Quiet read-only scan of the codebase and docs**:
   - Check existing `GEMINI.md`, `README.md`, package/build manifests (`package.json`, `pubspec.yaml`, `pyproject.toml`, `build.gradle*`, etc.), and `docs/` (`docs/specs/*.md`, architecture docs).
   - Detect whether the project has a **UI** or is **non-UI**.
   - **If UI app**: Identify top-level screens/pages/routes, their primary UI file, associated logic/state/service files, **screen-owned sub-views** (cards, modals, dialogs, bottom sheets), and any **shared multi-screen components**.
   - Identify **Shared "Front-Door" Modules** (auth, database/API clients, navigation/router, theme/design system, shared utilities).
   - Catalog every key doc and `docs/specs/*.md` file with a crisp 1-line summary and concrete `"Read ONLY When..."` trigger (**Living Spec Policy — `MAP-REQ-08`**: favor evolving one living spec per app or feature area in place with immutable IDs and Revision History, using the Smart Doc Index for multi-spec apps rather than creating per-tweak spec files).
3. **Standardize Screen IDs (`SCR-001`+)**:
   - Assign sequential hyphenated IDs (`SCR-001`, `SCR-002`, …) to top-level screens (normalizing ad-hoc legacy numbering unless the user explicitly asks to keep specific live debug codes, in which case record both cleanly).
   - List screen-owned cards/popups under their parent screen's `Sub-Views` column (e.g., `Rest Card (lib/.../rest_card.dart)`) rather than minting separate top-level IDs for minor cards. Use optional child IDs (e.g., `SCR-006.1`) only for complex standalone modals that warrant one.
   - List shared dialogs/cards used on multiple screens **once** under Section 2 (**Shared "Front-Door" Modules & Components**).
4. **Verify every file path**: Confirm that every file path written into `docs/PROJECT_MAP.md` exists case-exactly on disk. If the map exceeds `~200` lines on large repos, segment domain tables into `docs/maps/<domain>.md` sub-maps (`<= 200` lines each) linked from `docs/PROJECT_MAP.md`.
5. **Write / Non-Destructively Merge**:
   - **`GEMINI.md`**: If `GEMINI.md` already exists, **never overwrite or delete existing user rules**—merge/append only the `Low-Token Search Discipline & Project Map` block (and Screen ID note if UI) while keeping total file size concise (~100–120 lines target). If none exists, generate from the full starter template.
   - **`docs/PROJECT_MAP.md`**: Write using 1-line table rows, keeping total length <= ~200 lines.
6. **Confirm & Offer Non-Destructive Guardrails**: Summarize what was mapped (screen count, shared modules, indexed specs, and any `GEMINI.md` merge) with clickable links; offer to wire deterministic Map Freshness + brownfield **Scoped Ratchet** Front-Door Boundary checks from [mechanical-checks.md](references/mechanical-checks.md) without overwriting existing linter/CI configs (following the Plan Approval Gate before editing existing repo configs/tests), then end with `Next Steps` & Session Hygiene below.

---

## Mode 3: Health Check / Prune (Audit)

Keep existing maps accurate, lean, and ghost-free without touching source code or specs:

1. **Safety Guardrail (`MAP-NFR-03`)**: Never delete or modify application source files or spec documents during Health Check—only inspect them and update `docs/PROJECT_MAP.md` (and `GEMINI.md` only if out-of-budget or stale).
2. **Run Deterministic Map Check First + Ghost Detection**:
   - Discover and run the repo's configured map-freshness check (`package.json`, `pyproject.toml`, `flutter test`, CI script) if present; flag if no automated map check is configured and offer [mechanical-checks.md](references/mechanical-checks.md) recipes.
   - Verify every non-fenced backticked path in `docs/PROJECT_MAP.md` (and any linked `docs/maps/<domain>.md` sub-maps) case-exactly against disk, removing or updating dead/moved paths (`current truth only`—never leave strikethrough history).
3. **Drift, Gap, Barrel & Spec-Graveyard Detection (`MAP-REQ-08`)**:
   - Scan broad source roots (`src/`, `lib/`, `app/`), shared service folders, and `docs/` (`docs/specs/*.md`) for newly added structural files missing from `docs/PROJECT_MAP.md` (plus orphaned sub-maps in `docs/maps/`), and spot-check ignored `index.*`/`types.*` files to ensure business logic isn't hiding behind barrel exemptions.
   - Ensure UI screens follow the `SCR-001` standard and parent-owned sub-views are grouped cleanly under their parent screen.
   - Check `docs/specs/` for retired, superseded, or duplicate per-tweak spec files; recommend moving retired/superseded specs to `docs/specs/archive/` and prune or update stale Smart Doc Index rows cleanly.
4. **Size Budget & Always-On Audit**:
   - Check line and byte counts: `GEMINI.md` <= ~120 lines (flag oversized `GEMINI.md` > ~120 lines or > ~6 KB carrying screen/module tables that belong on-demand in `docs/PROJECT_MAP.md`); `docs/PROJECT_MAP.md` (and each linked sub-map) <= ~200 lines.
   - Collapse verbose descriptions into crisp 1-line rows, remove duplicate entries, and strip any appended changelog/history prose.
   - Remind the user they can run `/context` and `/usage` (CLI) to inspect live always-on rule/tool token overhead.
5. **Report Summary**: Present a concise bullet summary of fixed ghost paths, newly mapped items, lines trimmed, and clickable links to the updated files, then close with the section below.

---

## End-of-Run `Next Steps` & Session Hygiene (`PLAN-REQ-08`)

End every completed Mode 1, Mode 2, or Mode 3 run with this concise 2–3 line block:
- **Next Steps**: *Mode 1* -> run **`/flow-discuss-design`** (Quick Outline or Deep Spec) or **`/flow-plan`** (auto-bundles remaining Slice #0 items as Phase 0); *Modes 2–3* -> run **`/flow-discuss-design`** for new features or **`/flow-plan`** to build the next slice.
- **Session Hygiene**: *Tip: start `/flow-discuss-design` or `/flow-plan` in a fresh chat now that `GEMINI.md` and `docs/PROJECT_MAP.md` carry your routing context.*
