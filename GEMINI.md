# workFlow-Skills

## Project Overview
- **What it is**: Central Git repository for personal `/flow-*` Antigravity workflow plugins, imported upstream skills, always-on rules, reference templates, and traceable requirements specifications.
- **Tech Stack & Platform**: Native Antigravity plugins (`plugin.json`, Markdown `SKILL.md` / `rules/AGENTS.md`, SVG icons) + PowerShell sync script (`scripts/sync-plugins.ps1`) targeting Windows (`~/.gemini/config/plugins/`).

## Architectural Golden Rules
- **Naming Standard**: Every custom personal plugin and slash command uses the `flow-*` lowercase kebab-case prefix (`plugins/flow-<name>/`); imported upstream plugins retain their upstream lowercase kebab-case names (`plugins/<name>/`).
- **Single Source of Truth & Sync**: Edit plugins in `plugins/<name>/` in this repo and deploy via `powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PushToGlobal` (or pull live global edits back via `-Direction PullFromGlobal`).
- **Plugin Manifest & Rule Hygiene**: Only use supported top-level keys in `plugin.json` (`name`, `displayName`, `version`, `description`, `logo`, `suggestedPrompts`). Keep `rules/AGENTS.md` ultra-lean plain Markdown (NO YAML frontmatter) for universal always-on invariants only; put topic-, stack-, or phase-specific rules in `rules/<topic>.md` with valid snake_case YAML frontmatter (`trigger: model_decision` + `description`, or `trigger: glob` + quoted `globs`).
- **Spec Traceability**: Keep requirements IDs immutable when revising `docs/specs/*-requirements.md` and keep `README.md` in sync when adding/removing plugins.

## Low-Token Search Discipline & Routing
1. **Check `docs/PROJECT_MAP.md` FIRST** before listing directories, running broad codebase greps, or opening docs in `docs/specs/` (except active `/flow-debug` error-anchor lookups or bounded live probes).
2. Jump straight to the mapped shared module or plugin entry point listed in `docs/PROJECT_MAP.md`.
3. Open a spec in `docs/specs/` **only** when its `"Read ONLY When..."` trigger in the **Smart Doc Index** matches your current task.
4. Auto-update `docs/PROJECT_MAP.md` **only** on structural changes (new/renamed/deleted plugins, shared scripts, or specs)—using 1-line table rows, current truth only, verified disk paths, and staying under ~200 lines.
