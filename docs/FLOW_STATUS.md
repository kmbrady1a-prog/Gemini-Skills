# Flow Readiness Ledger (`docs/FLOW_STATUS.md`)

> On-demand project skill pass ledger. Persists recorded sweep facts, profile overrides, active waivers, and milestone snooze state; live staleness is evaluated dynamically on read without modifying this file.

## Project Profile
- **hasUI**: `true`
- **hasRiskSurface**: `false`
- **hasSpecs**: `true`
- **hasGit**: `true`
- **lastDetected**: `2026-12-17T23:39:06Z`

### User Overrides
*(None)*

## Gate Passes (Recorded Facts)
| Gate | Tier | Has Full Security Pass | Last Full Mode | Last Pass Mode | Timestamp (ISO-8601) | Pass Commit | Open Blockers | Slices Since Pass | Audited Scope | Summary |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SEC` | `ReleaseBlocker` | `false` | `—` | `—` | `—` | `—` | `0` | `0` | `—` | `Not applicable (no auth/DB/API/payments/deploy risk surface)` |
| `QA` | `ReleaseBlocker` | `N/A` | `—` | `—` | `—` | `—` | `0` | `0` | `—` | `Never run` |
| `MAP` | `ReleaseBlocker` | `N/A` | `—` | `M3` | `2026-12-17T23:39:06Z` | `5028e8f` | `0` | `0` | `docs/PROJECT_MAP.md, GEMINI.md, scripts/save-guard.sh, scripts/validate-suite.ps1` | `Mode 3 clean (0 blockers); dirty working tree pending commit` |
| `REF` | `MilestoneTracked` | `N/A` | `—` | `—` | `—` | `—` | `0` | `1` | `—` | `Never run (2026-12-14 audit-history entry was Mode 1 only)` |
| `SPEC` | `MilestoneTracked` | `N/A` | `—` | `—` | `—` | `—` | `0` | `0` | `—` | `Never run` |

## Waivers & Milestone Snooze
| Gate / Trigger | Kind | Reason | Release Tag | Snoozed At Slice | Snoozed Until |
| :--- | :--- | :--- | :--- | :--- | :--- |

*(None)*

## History / Notes
- `2026-12-17`: Initialized via `/flow-project-map` Mode 3 conservative brownfield seeding. Prior `2026-12-14` entry in `docs/audit-history.md` was Mode 1 (non-qualifying for `REF`). `MAP` Mode 3 passed with `0` blockers; working tree has uncommitted Slice 1 & untracked files.
- `2026-12-17`: Slice `deep-dive-series-s1` (`DDS-REQ-01`..`10`) completed; incremented `REF` `Slices Since Pass` to `1`.
