# Project Map & Low-Token Routing Rule (`flow-project-map`)

Apply these rules in every project workspace:

1. **Auto-Detection (Once per Conversation)**:
   - When starting work in an active workspace missing `GEMINI.md` or `docs/PROJECT_MAP.md`, briefly offer once (non-blocking) to set up the Context Kit via `/flow-project-map` so future chats stay low-token. Do not nag repeatedly if the user moves straight into their task.

2. **Low-Token Routing & Search Discipline**:
   - Whenever `docs/PROJECT_MAP.md` exists, read/consult it **before** running broad directory listings, codebase-wide greps, or opening files in `docs/specs/`.
   - Jump directly to mapped Screen IDs (`SCR-001`, `SCR-002`, …), parent-owned sub-views (cards/modals listed under their parent screen), and shared "Front-Door" modules.
   - Open a file in `docs/specs/` (or other mapped docs) **only** when its `"Read ONLY When..."` trigger matches the current task.

3. **Continuous Automatic Map Updates (4 Anti-Bloat Guardrails)**:
   - Update `docs/PROJECT_MAP.md` (and `GEMINI.md` only if Golden Rules change) automatically at task completion **only** when a **structural change** occurred:
     - Adding, renaming, or removing a screen, notable card/modal sub-view, shared Front-Door module, spec doc, or Golden Rule.
     - **Skip updates** for minor bug fixes, copy edits, styling tweaks, or refactors that do not change file paths or component ownership.
   - Enforce all four guardrails on every update:
     1. **Structural changes only** (no noisy churn).
     2. **Compact 1-line table rows only** (no prose paragraphs or essays).
     3. **Current truth only** (replace or delete stale rows in place; never append history logs).
     4. **Verify paths & obey size caps**: Confirm every written file path exists on disk, keep `GEMINI.md` <= ~120 lines and `docs/PROJECT_MAP.md` <= ~200 lines (compress or prune rather than blindly appending).
