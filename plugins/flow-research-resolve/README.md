# Flow Research & Resolve (`/flow-research-resolve`)

An Antigravity plugin for **deep read-only code investigation and plain-language solution exploration** in existing codebases. It sits between *"How is this actually working in our code right now?"* and *"Let's lock in the right technical solution and generate an implementation plan."*

## Where `/flow-research-resolve` Fits in Your `/flow-*` Suite

| Command | When to Use It | Primary Focus |
| :--- | :--- | :--- |
| **`/flow-discuss-design`** | Greenfield apps, brand-new features, or product spec revisions | *"What should we build?"* — Plain-language product requirements (`REQ-*`/`NFR-*`) exported to `docs/specs/<slug>-requirements.md`. |
| **`/flow-debug`** | Obvious error messages, stack traces, build/lint errors, or failing tests (`<= 2` prod files) | *"What broke here and what's the minimal fix?"* — Anchor-First fast triage, 4-line Diagnosis Card, and 1-click confirmation (escalating complex bugs here). |
| **`/flow-research-resolve`** | Changing an existing feature, diagnosing a complex/multi-file/ambiguous bug, or untangling a workflow in code | *"How does the code work right now, and how should we change/fix it?"* — Deep read-only code trace, visual "As-Is" flow, and 2–3 concrete solution options leading to `docs/specs/<slug>-resolution.md` or directly to `implementation_plan.md`. |
| **`/flow-refactor-audit`** | Periodic Pit-Stop health checks, Module Lock-In hardening, or full Deep-Overhaul sweeps | *"Where is our codebase fragile or drifting from standards?"* — 17-lens architectural, state-machine, concurrency, and security audit. |

## Key Capabilities

- **Fast-Path Registry & Multi-Package Discovery**: Automatically checks `docs/PROJECT_MAP.md` (`SCR-001`+) and `GEMINI.md` (**Screen ID Lookup Table** + **Shared Capabilities Registry**), `docs/specs/`, and sibling shared packages (or legacy `DEBUG_SCREEN_ID_MAP.csv` if present) first.
- **Trace-First Autonomous Code Investigation**: Immediately traces the execution path (entry points -> state controllers/notifiers -> services/repositories -> database/API boundaries) in 100% read-only mode before its first substantive response.
- **Plain-Language Cause & Effect + Visual & Clickable Evidence**: Explains what the code is doing in everyday language without raw code dumps—anchoring every factual claim to clickable `file:line` links and a Mermaid diagram of the current ("As-Is") flow.
- **Structured Solution Options with `(Recommended)` Engineering Guidance**: Compares 2–3 concrete ways to solve the problem, detailing each option's **Blast Radius** (files and shared Front Doors touched), **Pros/Cons**, and **Regression Risk**, highlighting the `(Recommended)` engineering option while staying neutral on product/UX preferences.
- **Dual Wrap-Up Hand-Off (plus Safe Experiments)**: Once you lock in a solution, choose whether to:
  1. **Save a Workspace Resolution Spec** (`docs/specs/<slug>-resolution.md`) for `/flow-plan` (or built-in `/plan` as fallback) in any session, or
  2. **Generate `implementation_plan.md` Directly** (complete with the 4-point Foundation & Reuse Check and approval prompt), or
  3. **Try it safely first** — run a 3-attempt in-place feasibility experiment behind a hidden snapshot and undo all experiment edits cleanly via **`Save findings & undo experiment`**.
- **Always-On Global Plan Approval Gate (`rules/AGENTS.md`)**: Enforces a reviewable Implementation Plan, 4-point Foundation & Reuse Check, and hard stop before Plan Mode exit or code edits across every project, with a read-only Plan Mode fallback.

## Repository Structure

```text
flow-research-resolve/
├── plugin.json                                     # Antigravity plugin manifest
├── README.md                                       # Plugin overview
├── assets/logo.svg                                 # Plugin icon
├── rules/
│   └── AGENTS.md                                   # Always-on global Plan Approval Gate rule
└── skills/
    └── flow-research-resolve/
        ├── SKILL.md                                # Core workflow instructions & guardrails
        └── references/
            ├── board-template.md                   # Live Research & Resolution Board template
            └── resolution-template.md              # Workspace resolution spec & plan hand-off template
```
