# Project To-Do View (`docs/BACKLOG.md`)

> *Auto-generated from project specs, readiness ledger, audit/security logs, lessons, and version tags. Do not hand-edit; edit the linked source file and re-run `/flow-project-map` (Mode 3) to refresh.*

## Readiness Summary
| Gate | Plain Status | Reason / Next Action |
| :--- | :--- | :--- |
| `SEC` | `Not applicable` | Static showcase & Markdown skill repo (`hasRiskSurface = false`) |
| `QA` | `Never run` | Run `/flow-qa` Mode 1 or Mode 2 on showcase UI pages (`docs/*.html`) |
| `MAP` | `Needs re-check` | Mode 3 passed at `86bb158` (`0` blockers), but working tree has uncommitted spec/backlog/status edits — commit clean and re-verify |
| `REF` | `Never run` | Advisory (`MilestoneTracked`, `2` slices since baseline): run `/flow-refactor-audit` Mode 2 or Mode 3 when ready |
| `SPEC` | `Needs re-check` | Mode 2 passed at `d481410` on `deep-dive-series-requirements.md`, but `flow-plan-requirements.md` (`v1.7`) & `flow-discuss-design-requirements.md` (`v1.9`) changed since pass |

## ① Urgent & Overdue *(Failed/stale SEC items, overdue review dates, or unconfirmed ready version)*
*(None)*

## ② Unfinished Slice *(Partially delivered `[ ]` slices)*
- [`RDY-REQ-01`–`05` (`Now — Slice 1`)](docs/specs/flow-readiness-tracking-requirements.md) — On-demand `docs/FLOW_STATUS.md` ledger, auto-detected profile, risk-scoped staleness, verified pass criteria, and brownfield seeding

## ③ Repeated Lessons *(2+ saved lessons with same category and cause, no rule yet)*
*(None)*

## ④ Next *(Open `Next` spec slices and non-overdue `SEC-` / `REF-` items)*
- [`DDS` (`Next — Slice 2`)](docs/specs/deep-dive-series-requirements.md) — Optional live HTTP link-checker script or `/flow-qa` Mode 4 pre-publish sweep prior to pushing `main` to GitHub Pages
- [`RDY-REQ-06`–`08` (`Next — Slice 2`)](docs/specs/flow-readiness-tracking-requirements.md) — Hard pre-release gate in `/flow-qa` Mode 4, two-tier auditable waivers, and interactive Milestone Prompt Cards
- [`REF-011`](docs/audit-history.md) — Historical `/plan` wording in older spec top-level prose/diagrams *(deferred P3)*

## ⑤ Cleanups *(Open Prototype Shortcut cleanup triggers and minor cleanups)*
*(None)*

## ⑥ Later *(Open `Later` spec slices)*
- [`DDS` (`Later`)](docs/specs/deep-dive-series-requirements.md) — Periodic refresh of Stage-1 research dossiers as new 2027+ empirical AI-engineering studies emerge
- [`MECH` (`Later`)](docs/specs/flow-mechanical-guardrails-requirements.md) — Evaluate optional stack-specific CI templates (e.g., GitHub Actions reusable workflow snippets) if real demand emerges
- [`ENH` (`Later`)](docs/specs/flow-suite-enhancements-requirements.md) — Revisit deferred Parking Lot items (Git worktrees/branch finish, session transcript forensics, tactical debugging playbooks) only if real workflow pain emerges
