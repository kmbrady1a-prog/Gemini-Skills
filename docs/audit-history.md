# Refactoring & Codebase Health Audit History (`docs/audit-history.md`)

Decision memory log for `/flow-refactor-audit` runs in `workFlow-Skills`. Future audits respect explicitly accepted/deferred items listed below unless newly broken or worsened.

---

## 2026-12-14 — Mode 1: Module Lock-In (Commit `42c8c4b` `/flow-plan` Rollout)

- **Restore Tag**: `pre-refactor-20261214`
- **Scope**: Commit `42c8c4b` (`Created/flow-plan`) + immediate Front-Door touchpoints (`scripts/sync-plugins.ps1`, always-on rules, companion `README.md`s & templates).
- **Resolved Findings (`REF-001`..`REF-010`)**:
  - `REF-001` (`P1`): Added `GEMINI.md + docs/PROJECT_MAP.md` Context Kit scaffold to Phase 0 in `plugins/flow-plan/skills/flow-plan/references/plan-template.md` and moved `SCR-001` post-Phase 0 Green Checkpoint.
  - `REF-002` (`P1`): Added bounded `/flow-plan` Step 4 micro-tweak carve-out (`<= 2` cumulative touched slice files, non-Front-Door, non-structural) to `plugins/flow-research-resolve/rules/AGENTS.md`; added Shared Front-Door exclusion and mutating-command guard to `plugins/flow-plan/skills/flow-plan/SKILL.md`.
  - `REF-003` (`P1`): Resolved cleanly by the user's uncommitted 3-PNG flowchart refresh (`docs/flow-skills-modes-flowchart.png`, `docs/ai-development-playbook-flowchart.png`, `docs/ai-development-playbook-flowchart-page2.png`), deleting `docs/flow-skills-flowchart.png` and `docs/flow-skills-modes-flowchart.svg` and indexing all 3 PNGs in `README.md` & `docs/PROJECT_MAP.md`.
  - `REF-004` (`P1`): Hardened `scripts/sync-plugins.ps1` with staging-atomic swaps (`staging`/`bak` + `catch` rollback) and `SupportsShouldProcess` (`-WhatIf`).
  - `REF-005` (`P2`): Switched `flow-plan` (`SKILL.md`, `plan-template.md`, `docs/specs/flow-plan-requirements.md` `v1.3`) to heading-based spec sync (*Open Questions / Unconfirmed Assumptions / Pending Research* and *Revision History*, regardless of section number) and fixed Quick Outline section numbering.
  - `REF-006` (`P2`): Registered zero-spec Quick Outlines in `docs/PROJECT_MAP.md` immediately upon creation, made Step 4 Option 4 (`Mode 2`) and `@<doc>` Session Hygiene links conditional, and clarified partial-slice / `*-resolution.md` sync wording.
  - `REF-007` (`P2`): Updated stale `/plan` references and capabilities across companion plugin `README.md`s, `flow-research-resolve/references/board-template.md`, and root `README.md`.
  - `REF-008` (`P2`): Added Step 1 `<user_information>` workspace precondition, qualified Step 2 re-entry cancel wording, and added cumulative 2-file cap + red-check/cancel exits for Step 4 warm micro-tweaks.
  - `REF-009` (`P2`): Promoted `## End-of-Run Next Steps & Session Hygiene (PLAN-REQ-08)` to top-level closing sections in `flow-project-map/SKILL.md` (covering Mode 2) and `flow-refactor-audit/SKILL.md` (covering `Audit Report Only`).
  - `REF-010` (`P2`): Added repeatable read-only `scripts/validate-suite.ps1` (with `-CheckGlobalParity`) and registered it in `docs/PROJECT_MAP.md`.
- **Accepted / Deferred Trade-Offs**:
  - `REF-011` (`P3`): Older top-level prose and Mermaid diagrams in `docs/specs/flow-discuss-design-requirements.md`, `docs/specs/flow-research-resolve-requirements.md`, and `docs/specs/flow-spec-check-requirements.md` retain historical `/plan` wording (their newer requirements already target `/flow-plan`); deferred indefinitely to avoid unnecessary historical spec churn.
