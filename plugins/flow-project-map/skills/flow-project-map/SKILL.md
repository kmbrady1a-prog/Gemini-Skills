---
name: flow-project-map
description: >-
  Low-token project continuity and code/doc routing setup and audit workflow.
  Supports three operating modes: (1) New Project Scaffold (GEMINI.md +
  docs/PROJECT_MAP.md), (2) Existing Project One-Time Scan (non-destructive
  GEMINI.md merge, standardized SCR-001+ screen IDs with parent-owned
  sub-views, shared Front-Door modules, and "Read ONLY When..." Smart Doc
  Index), and (3) Health Check / Prune audit to remove ghost paths and keep
  maps under strict size caps. Triggered by /flow-project-map or setup prompts.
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
5. Read [slice-0-checklist.md](references/slice-0-checklist.md) and include a brief, tailored **Slice #0: Golden Skeleton** checklist (omitting UI-only items for non-UI projects) so the user's very first `/plan` lays down strict linting, clean layer boundaries, shared Front Doors, and a passing test/fixture setup before Feature #1.
6. Present clickable links to `GEMINI.md` and `docs/PROJECT_MAP.md` and note that the automatic global rule will keep the map updated on structural changes going forward.

---

## Mode 2: Existing Project One-Time Scan

Pay the discovery token cost **once** so future independent task conversations don't have to:

1. **Read templates first**: Read [gemini-template.md](references/gemini-template.md) and [project-map-template.md](references/project-map-template.md).
2. **Quiet read-only scan of the codebase and docs**:
   - Check existing `GEMINI.md`, `README.md`, package/build manifests (`package.json`, `pubspec.yaml`, `pyproject.toml`, `build.gradle*`, etc.), and `docs/` (`docs/specs/*.md`, architecture docs).
   - Detect whether the project has a **UI** or is **non-UI**.
   - **If UI app**: Identify top-level screens/pages/routes, their primary UI file, associated logic/state/service files, **screen-owned sub-views** (cards, modals, dialogs, bottom sheets), and any **shared multi-screen components**.
   - Identify **Shared "Front-Door" Modules** (auth, database/API clients, navigation/router, theme/design system, shared utilities).
   - Catalog every key doc and `docs/specs/*.md` file with a crisp 1-line summary and concrete `"Read ONLY When..."` trigger.
3. **Standardize Screen IDs (`SCR-001`+)**:
   - Assign sequential hyphenated IDs (`SCR-001`, `SCR-002`, …) to top-level screens (normalizing ad-hoc legacy numbering unless the user explicitly asks to keep specific live debug codes, in which case record both cleanly).
   - List screen-owned cards/popups under their parent screen's `Sub-Views` column (e.g., `Rest Card (lib/.../rest_card.dart)`) rather than minting separate top-level IDs for minor cards. Use optional child IDs (e.g., `SCR-006.1`) only for complex standalone modals that warrant one.
   - List shared dialogs/cards used on multiple screens **once** under Section 2 (**Shared "Front-Door" Modules & Components**).
4. **Verify every file path**: Confirm that every file path written into `docs/PROJECT_MAP.md` actually exists on disk.
5. **Write / Non-Destructively Merge**:
   - **`GEMINI.md`**: If `GEMINI.md` already exists, **never overwrite or delete existing user rules**—merge/append only the `Low-Token Search Discipline & Project Map` block (and Screen ID note if UI) while keeping total file size concise (~100–120 lines target). If none exists, generate from the full starter template.
   - **`docs/PROJECT_MAP.md`**: Write using 1-line table rows, keeping total length <= ~200 lines.
6. **Confirm with the user**: Summarize what was mapped (screen count, shared modules, indexed specs, and any `GEMINI.md` merge) with clickable links, and invite quick corrections.

---

## Mode 3: Health Check / Prune (Audit)

Keep existing maps accurate, lean, and ghost-free without touching source code or specs:

1. **Safety Guardrail (`MAP-NFR-03`)**: Never delete or modify application source files or spec documents during Health Check—only inspect them and update `docs/PROJECT_MAP.md` (and `GEMINI.md` only if out-of-budget or stale).
2. **Path Verification (Ghost Detection)**:
   - Check every file path referenced in `docs/PROJECT_MAP.md` against disk.
   - Remove or update dead/moved paths (`current truth only`—never leave strikethrough history).
3. **Drift & Gap Detection**:
   - Scan screen directories, shared service folders, and `docs/` (`docs/specs/*.md`) for newly added files missing from `docs/PROJECT_MAP.md`.
   - Ensure UI screens follow the `SCR-001` standard and parent-owned sub-views are grouped cleanly under their parent screen.
4. **Size Budget & Anti-Bloat Enforcement**:
   - Check line counts: `GEMINI.md` <= ~120 lines; `docs/PROJECT_MAP.md` <= ~200 lines.
   - Collapse verbose descriptions into crisp 1-line rows, remove duplicate entries, and strip any appended changelog/history prose.
5. **Report Summary**: Present a concise bullet summary of fixed ghost paths, newly mapped items, lines trimmed, and clickable links to the updated files.
