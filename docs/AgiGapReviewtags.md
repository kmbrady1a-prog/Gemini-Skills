| Board tag | Where it is in the gap review | In plain terms |
| --- | --- | --- |
| G1a | Gap #1, fix (a): commit at `/flow-plan` close-out | When a slice is done, offer to "save a restore point" (a Git commit). You click to approve. |
| G1b | Gap #1, fix (b): mandatory CI in Slice #0 | Set up automatic checks that run on every save, so they don't depend on the AI remembering. |
| G1c | Gap #1, fix (c): "Release Gate" in `/flow-qa` | A pre-deploy checklist: version, change notes, how to roll back. |
| G2 | Gap #2: no retrospective/learning loop | When a bug gets through, record which check should have caught it. A lesson that repeats becomes a project rule. |
| G3 | Gap #3: value never validated | "Did anyone actually use this feature?" |
| G4 | Gap #4: backlog/debt scattered | One generated to-do list covering open slices, deferred fixes and security items. |
| G5 | Gap #5: no spikes/sizing/WIP, plus contradiction D1 | A safe "try it on a throwaway branch" mode. |
| G6 | Gap #6: DoD not project-level; tests written after code | Write failing tests from the requirements before the code, plus a short "done means…" list. |
| G7 | Gap #7: no production incident path | A clean way to fix a bug in the live app. |
| G8 | Gap #8: humans approve plans, not code | Always show what changed, and auto-review risky changes (auth, payments, data rules). |
| D-fix | Section 4 items D3, D4, D10 | Housekeeping: one Slice #0 checklist, fix the 7-vs-8 count, add CI to this repo. |
| D-trim | Section 4 items D5, D6 | Remove repeated protocol text and simplify the gate exceptions. |