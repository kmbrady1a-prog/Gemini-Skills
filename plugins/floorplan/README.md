# Floorplan (Antigravity Plugin)

Imported from [`haydenschmitty/floorplan`](https://github.com/haydenschmitty/floorplan) (v0.11.0, MIT License).

## What It Does
- **Codebase Map (`/floorplan`)**: Scans one repo or multiple side-by-side repos, parses imports and HTTP routes, and builds a self-contained interactive HTML map (`floorplan/index.html`) with plain-English and developer views.
- **Blueprint Mode**: Turns a PRD or system description into a planned architecture map (`floorplan/plan.json`) before code is written.
- **Health Check & Recent Work**: Flags common static security/configuration issues and highlights recently changed files and endpoints.

## Antigravity Notes
- Requires **Node.js ≥ 18** (zero npm dependencies).
- Runs **on demand** via `/floorplan` with no always-on `rules/AGENTS.md`.
- In Antigravity (without `claude` or `codex` CLIs), pass `--agent none` (or set `FLOORPLAN_AGENT=none`) when building so the viewer does not advertise Claude/Codex CLI buttons, and skip `--claude-md` (`CLAUDE.local.md`) unless explicitly requested.
