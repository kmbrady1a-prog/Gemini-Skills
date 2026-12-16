# Flow Debug (`/flow-debug`)

A lightweight Antigravity plugin for **fast-start bug triage and minimal localized fixes** (`<= 2` production files, zero Front-Door bypasses). Built to eliminate slow turn-1 documentation reading and heavy planning ceremonies on concrete errors while checking for Front-Door bypasses (escalating unless an explicit temporary hotfix override is approved), enforcing Prove-It + linter/boundary + `git diff` suppression-tampering verification, and escalating cleanly to `/flow-research-resolve`.

## `/flow-debug` vs. `/flow-research-resolve`

| Dimension | **`/flow-debug`** | **`/flow-research-resolve`** |
| :--- | :--- | :--- |
| **Best For** | Error messages, stack traces, build/lint errors, failing tests, localized UI bugs (`<= 2` prod files) | Complex multi-layer bugs, architectural trade-offs, Shared Front-Door changes, ambiguous root causes |
| **Turn-1 Startup** | **Anchor-First** (`<= 4` targeted reads/greps; skips `README.md` & `docs/specs/`) | Full 4-layer execution trace + manifests/SDK doc verification |
| **Approval Gate** | **4-line Diagnosis Card** + 1-click chat confirmation (skips `implementation_plan.md`) | Live Research Board + Mermaid flow + 2–3 options + full `implementation_plan.md` |
| **Always-On Rules** | **Zero** new `rules/AGENTS.md` files (minimal baseline token overhead) | Owns the global Plan Approval Gate (`rules/AGENTS.md`) |

## Daily Speed & Chat-Hygiene Habits

- **Pair with Lower Thinking Effort**: For routine error messages, build errors, or failing tests, pair `/flow-debug` with **`Low`** or **`Medium`** thinking effort (e.g., `/effort low` or `/effort medium` in CLI, or a lighter effort setting in Antigravity) instead of `High` to cut startup thinking latency even further.
- **1 Bug = 1 Fresh Chat (Default)**: Start a fresh chat for each unrelated bug so old logs and rejected hypotheses don't pollute context or inflate token cost. **Stay in the same chat** when fixing a direct follow-up cascade in the exact same files (reusing warm prompt cache).

## Plugin Structure

```text
flow-debug/
├── plugin.json                                     # Antigravity plugin manifest
├── README.md                                       # Plugin overview & speed habits
├── assets/logo.svg                                 # Plugin icon
└── skills/
    └── flow-debug/
        ├── SKILL.md                                # Ultra-lean (<= 100 lines) hot-path skill
        └── references/
            └── cold-paths.md                       # On-demand live probes & hunk-safe revert playbook
```
