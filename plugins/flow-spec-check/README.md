# Flow Spec Check (`/flow-spec-check`)

An Antigravity plugin for **zero-history Goldfish spec stress-testing**, **spec-vs-code drift & Execution Floor checking**, and **high-stakes Doubt diff verification**—paired with an always-on global Execution Floor Guard rule.

## Operating Modes

| Mode | When to Use | What It Does | Output Artifact |
| :--- | :--- | :--- | :--- |
| **1. Goldfish Spec Stress-Test** | After `/flow-discuss-design` or before `/flow-plan` | Spawns 3 parallel zero-history read-only `research` subagents (Comprehension, Contrarian/YAGNI, Blind-Spot & TRIZ) with spec path only; synthesizes findings and offers clickable spec revisions | `spec_stress_test_report.md` |
| **2. Spec-vs-Code Drift & Floor Check** | After implementing features or before a milestone | Routes via `docs/PROJECT_MAP.md`, treats `[x]` checkboxes as unverified claims (recognizing `(automated checks + user visual confirmation)`), splits **Real Gaps** (`-> /flow-plan`) vs. **Intentional Evolution** (`-> living-spec sync`), and scans for Floor Guard violations | `spec_drift_report.md` |
| **3. High-Stakes Doubt Diff Check** | Before committing risky auth, migration, concurrency, or invariant changes | Extracts isolated `ARTIFACT + CONTRACT` (stripping author reasoning), runs an adversarial fresh-context Doubt reviewer biased to disprove claims, and verifies the Standing Definition of Done | `doubt_diff_report.md` |

## Always-On Execution Floor Guard (`rules/AGENTS.md`)

Applied globally across every coding conversation (`<= 40` lines, no YAML frontmatter):
- **Floor Guard**: Never silently add suppressions (`@ts-ignore`, `eslint-disable`, `// ignore:`, `# noqa`), skip/delete tests, weaken assertions, or leave `TODO` stubs to turn checks green.
- **Evidence-Before-Done**: Run relevant tests, linter, and build checks and cite observed output; strip temporary debug logs and dead commented-out code.
- **Prove-It Bug Fixes & Stop-the-Line Debugging**: Reproduce bugs in testable logic with a failing test first; halt new feature edits while a build/test is red.
- **Thin Vertical Slices & Anti-Rationalization Guard**: Ship small verifiable increments, never auto-commit unasked, and reject common excuses for corner-cutting.

## Repository Structure

```text
flow-spec-check/
├── plugin.json                                     # Antigravity plugin manifest
├── README.md                                       # Plugin overview & mode summary
├── assets/logo.svg                                 # Plugin icon
├── rules/
│   └── AGENTS.md                                   # Always-on Execution Floor Guard & Verification rule
└── skills/
    └── flow-spec-check/
        ├── SKILL.md                                # 3-mode verification & review workflow
        └── references/
            ├── goldfish-lenses.md                  # Adapted Goldfish, Doubt & Floor rubrics (Apache 2.0 / MIT)
            └── report-templates.md                 # Templates for stress-test, drift, and doubt diff reports
```
