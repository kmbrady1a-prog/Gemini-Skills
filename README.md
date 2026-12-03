# Gemini-Skills (`/flow-*` Antigravity Plugin & Skill Suite)

Central Git repository for custom Antigravity engineering workflow plugins, skills, reference templates, and requirements specifications.

All skills in this repository follow the **`/flow-*` prefix standard** so typing **`/flow-`** in the Antigravity chat input immediately filters and groups your personal engineering skills in one place.

---

## Included `/flow-*` Plugins & Skills

| Slash Command | Plugin Folder | Purpose & Workflow Role | Specification |
| :--- | :--- | :--- | :--- |
| **`/flow-discuss-design`** | [`plugins/flow-discuss-design/`](plugins/flow-discuss-design/) | **Product & Feature Requirements Discovery**: Plain-language design interview, engineering best-practice stewardship, live Requirements Board, user-controlled external research, and traceable `docs/specs/<slug>-requirements.md` output ready for `/flow-spec-check` or `/plan`. | [`docs/specs/flow-discuss-design-requirements.md`](docs/specs/flow-discuss-design-requirements.md) |
| **`/flow-spec-check`** | [`plugins/flow-spec-check/`](plugins/flow-spec-check/) | **Goldfish Spec Stress-Test, Spec Drift & Execution Floor Guard**: Always-on `rules/AGENTS.md` Floor Guard & Evidence-Before-Done discipline + 3-mode verification (*Goldfish Spec Stress-Test*, *Spec-vs-Code Drift & Floor Check*, *High-Stakes Doubt Diff Check*). | [`docs/specs/flow-spec-check-requirements.md`](docs/specs/flow-spec-check-requirements.md) |
| **`/flow-research-resolve`** | [`plugins/flow-research-resolve/`](plugins/flow-research-resolve/) | **Deep Code Research, Solution Exploration & Global Plan Approval Gate**: Always-on `rules/AGENTS.md` approval gate + read-only code trace ("As-Is" Mermaid flow + `file:line` links), source-driven version checks, 2–3 concrete solution options, and `docs/specs/<slug>-resolution.md` or direct `implementation_plan.md` output. | [`docs/specs/flow-research-resolve-requirements.md`](docs/specs/flow-research-resolve-requirements.md) |
| **`/flow-refactor-audit`** | [`plugins/flow-refactor-audit/`](plugins/flow-refactor-audit/) | **17-Lens Architectural & Health Audit**: Stack-agnostic 17-lens audit (plus Android/Flutter and Web/Firestore overlays) with 3 modes (*Module Lock-In*, *Pit-Stop*, *Deep Overhaul*), 4 parallel read-only specialist subagents, plain-English reports, Git restore tags, characterization tests, and phased execution. | [`docs/specs/flow-refactor-audit-requirements.md`](docs/specs/flow-refactor-audit-requirements.md) |
| **`/flow-security-audit`** | [`plugins/flow-security-audit/`](plugins/flow-security-audit/) | **Attacker-Mindset Red-Team & Local Security Audit**: 3 modes (*Design Threat Model*, *Targeted Red-Team Check*, *Full Pre-Launch Audit*) with zero-history Red-Team subagents, Web/Firebase & Android/Flutter overlays, strict local-only safety boundary, `firestore-rules-author` delegation, and Prove-It negative exploit tests. | [`docs/specs/flow-security-audit-requirements.md`](docs/specs/flow-security-audit-requirements.md) |
| **`/flow-project-map`** | [`plugins/flow-project-map/`](plugins/flow-project-map/) | **Low-Token Project Continuity & Routing Kit**: Always-on global rule + 3-mode skill (*New Project Scaffold*, *Existing Project Scan*, *Health Check / Prune*) maintaining `GEMINI.md` + `docs/PROJECT_MAP.md` with standardized `SCR-001` IDs, parent-owned sub-views, shared Front-Door modules, and `"Read ONLY When..."` doc triggers. | [`docs/specs/flow-project-map-requirements.md`](docs/specs/flow-project-map-requirements.md) |

---

## Imported Upstream Plugins (Google Gemini Demolab)

| Slash Command | Plugin Folder | Purpose & Workflow Role | Upstream Source |
| :--- | :--- | :--- | :--- |
| **`/deep-research`** | [`plugins/deep-research/`](plugins/deep-research/) | **Multi-Agent Deep Research**: Orchestrates parallel research subagents across non-overlapping tracks, verifies claims against primary sources, resolves gaps, and synthesizes a grounded report with inline citations. | [`google-gemini/demolab/skills/deep-research`](https://github.com/google-gemini/demolab/tree/main/skills/deep-research) (Apache-2.0) |
| **`/gemini-frontend-design`** | [`plugins/gemini-frontend-design/`](plugins/gemini-frontend-design/) | **Web UI & Visual Craft**: Guides tailored visual direction, 3-size body typography discipline, opening format fit, art-directed imagery/motion, copy hygiene, and multi-viewport visual verification. | [`google-gemini/demolab/skills/gemini-frontend-design`](https://github.com/google-gemini/demolab/tree/main/skills/gemini-frontend-design) (Apache-2.0) |

---

## How the 6 Skills Fit Together

```mermaid
flowchart LR
    M["/flow-project-map\n(Shared Low-Token Project Map,\nSCR-001 IDs & Smart Doc Index)"] --> A["/flow-discuss-design\n(What to build:\nProduct & Feature Specs)"]
    M --> B["/flow-research-resolve\n(How code works now &\nbest technical solution)"]
    A --> SC1["/flow-spec-check (Mode 1)\n(Goldfish Spec Stress-Test)"]
    A --> SA1["/flow-security-audit (Mode 1)\n(Design Threat Model)"]
    SC1 --> P["/plan & Build\n(Protected by Execution Floor Guard)"]
    SA1 --> P
    B --> P
    P --> SC2["/flow-spec-check (Modes 2–3)\n(Spec-vs-Code Drift & Doubt Diff)"]
    P --> C["/flow-refactor-audit\n(Module Lock-In, Pit-Stop,\nor Deep-Overhaul Audit)"]
    P --> SA2["/flow-security-audit (Modes 2–3)\n(Red-Team & Pre-Launch Audit)"]
    C -.->|"Health Check\nreminder"| M
    A -.->|"Doc Index\nreminder"| M
```

---
## Repository Directory Structure

```text
Gemini-Skills/
├── README.md                                          # Suite overview & usage guide
├── .gitignore
├── docs/
│   └── specs/
│       ├── flow-discuss-design-requirements.md          # Spec for /flow-discuss-design
│       ├── flow-spec-check-requirements.md              # Spec for /flow-spec-check
│       ├── flow-research-resolve-requirements.md        # Spec for /flow-research-resolve
│       ├── flow-refactor-audit-requirements.md          # Spec for /flow-refactor-audit
│       ├── flow-security-audit-requirements.md          # Spec for /flow-security-audit
│       └── flow-project-map-requirements.md             # Spec for /flow-project-map
├── plugins/
│   ├── flow-discuss-design/                             # Standalone plugin bundle
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   └── skills/flow-discuss-design/
│   │       ├── SKILL.md
│   │       └── references/
│   ├── flow-spec-check/                                 # Standalone plugin bundle
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   ├── rules/
│   │   │   └── AGENTS.md
│   │   └── skills/flow-spec-check/
│   │       ├── SKILL.md
│   │       └── references/
│   ├── flow-research-resolve/                           # Standalone plugin bundle
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   ├── rules/
│   │   │   └── AGENTS.md
│   │   └── skills/flow-research-resolve/
│   │       ├── SKILL.md
│   │       └── references/
│   ├── flow-refactor-audit/                             # Standalone plugin bundle
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   └── skills/flow-refactor-audit/
│   │       ├── SKILL.md
│   │       └── references/
│   ├── flow-security-audit/                             # Standalone plugin bundle
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   └── skills/flow-security-audit/
│   │       ├── SKILL.md
│   │       └── references/
│   ├── flow-project-map/                                # Standalone plugin bundle
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   ├── rules/
│   │   │   └── AGENTS.md
│   │   └── skills/flow-project-map/
│   │       ├── SKILL.md
│   │       └── references/
│   ├── deep-research/                                   # Imported upstream plugin (Apache-2.0)
│   │   ├── plugin.json
│   │   ├── README.md
│   │   ├── assets/logo.svg
│   │   └── skills/deep-research/
│   │       └── SKILL.md
│   └── gemini-frontend-design/                          # Imported upstream plugin (Apache-2.0)
│       ├── plugin.json
│       ├── README.md
│       ├── assets/logo.svg
│       └── skills/gemini-frontend-design/
│           └── SKILL.md
└── scripts/
    └── sync-plugins.ps1                               # Syncs plugins between this repo and ~/.gemini/config/plugins/
```

---

## Syncing with Global Antigravity Plugins (`~/.gemini/config/plugins/`)

After editing any skill or adding a new plugin in `plugins/<name>/`, push changes to your live global Antigravity config with:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PushToGlobal
```

If you ever edit a `flow-*` or repo-tracked imported plugin directly in `C:\Users\User1\.gemini\config\plugins\` and want to pull those changes back into this Git repository before committing:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-plugins.ps1 -Direction PullFromGlobal
```
