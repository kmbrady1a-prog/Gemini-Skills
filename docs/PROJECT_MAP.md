# Project Map & Smart Doc Index

> **Maintenance Guardrails (4 Rules)**: (1) Update **only** on structural changes (plugins, shared modules, specs). (2) Keep **1-line table rows** under **~200 total lines**. (3) **Current truth only**—replace or delete stale rows instead of appending history. (4) Every listed path must exist on disk.

## 1. Shared "Front-Door" Modules & Components

*Centralized scripts, plugin entry points, and global rules. Open or reuse these directly instead of scanning directories.*

| Module / Component | File Path | Purpose / Reuse When... |
| :--- | :--- | :--- |
| `Plugin Sync Script` | `scripts/sync-plugins.ps1` | Syncs all `plugins/my-*` bundles between this Git repo and `~/.gemini/config/plugins/` (`PushToGlobal` / `PullFromGlobal`). |
| `My Discuss Design Plugin` | `plugins/my-discuss-design/skills/my-discuss-design/SKILL.md` | Core `/my-discuss-design` workflow (manifest: `plugins/my-discuss-design/plugin.json`, templates in `references/`). |
| `My Research Resolve Plugin` | `plugins/my-research-resolve/skills/my-research-resolve/SKILL.md` | Core `/my-research-resolve` read-only code investigation & option comparison workflow (templates in `references/`). |
| `My Refactor Audit Plugin` | `plugins/my-refactor-audit/skills/my-refactor-audit/SKILL.md` | Core `/my-refactor-audit` 17-lens architectural audit workflow (lenses & report template in `references/`). |
| `My Project Map Plugin` | `plugins/my-project-map/skills/my-project-map/SKILL.md` | Core `/my-project-map` 3-mode setup/audit skill (templates in `references/`). |
| `Global Project Map Rule` | `plugins/my-project-map/rules/AGENTS.md` | Always-on Antigravity rule for workspace auto-detection, low-token routing, and 4-guardrail auto-updates. |
| `Global Plan Approval Gate Rule` | `plugins/my-research-resolve/rules/AGENTS.md` | Always-on Antigravity rule requiring a reviewable Implementation Plan, 4-point check, and explicit user approval before editing or calling `exit_plan_mode`. |

---

## 2. Smart Doc Index

*Read a specification or guide **ONLY** when its trigger matches the active task.*

| Doc Path | 1-Line Summary | Read ONLY When... |
| :--- | :--- | :--- |
| `README.md` | Repository suite overview, 4-skill workflow diagram, folder tree, and sync commands. | Onboarding to the repo structure or adding/renaming a plugin in the suite. |
| `docs/specs/my-discuss-design-requirements.md` | Requirements spec for `/my-discuss-design` collaborative design & spec export workflow. | Modifying, revising, or auditing `plugins/my-discuss-design/`. |
| `docs/specs/my-research-resolve-requirements.md` | Requirements spec for `/my-research-resolve` code investigation & solution exploration workflow. | Modifying, revising, or auditing `plugins/my-research-resolve/`. |
| `docs/specs/my-refactor-audit-requirements.md` | Requirements spec for `/my-refactor-audit` 17-lens audit & phased execution workflow. | Modifying, revising, or auditing `plugins/my-refactor-audit/`. |
| `docs/specs/my-project-map-requirements.md` | Requirements spec for `/my-project-map` global rule, 2-file Context Kit, `SCR-001` standard, and guardrails. | Modifying, revising, or auditing `plugins/my-project-map/` or its reminder tie-ins. |
