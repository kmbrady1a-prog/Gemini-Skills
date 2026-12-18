# Requirements Specification: Technical Deep Dive Series (`Part 0`–`Part 10`, Setup & Swarm Blueprint)

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
Part 1 of the Technical Deep Dive (`docs/deep-dive-front-doors-rules-enforcement.md` and `docs/deep-dive.html`) proved out the developer-grade, adversarial-trace, external-research documentation pattern for Shared Front Doors, Global Rules, and Enforcement. Now the `WorkFlow-Skills` repository needs a complete, scalable **11-part Technical Deep Dive Series (`Part 0`–`Part 10`)** hosted under a clean **Series Catalog Hub** (`docs/deep-dive.html`), covering Setup & Harness Bootstrap (`Part 0`), Front Doors/Rules/Enforcement (`Part 1` relocated to `docs/deep-dive-front-doors.html`), and all `9` `/flow-*` skills (`Parts 2–10`), plus a concise **Imported Plugins Strip** (`deep-research`, `gemini-frontend-design`, `floorplan`) with summaries and direct upstream links. Because implementation will execute via `/swarm` with **Gemini Carbon** owning external deep research, this specification locks the shared architecture, per-worker file-ownership isolation boundaries, standardized interactive kit, committed research dossier contract, and generalized parity verification so parallel workers ship cleanly with zero merge collisions or citation drift.

- **Who**: Experienced "vibe coders", senior software engineers, and AI-assisted builders evaluating, configuring, or contributing to the `/flow-*` engineering skill suite.
- **What they already know / use**: Git, CLI/PowerShell/Bash, linters/AST boundary checks, automated testing, and Google Antigravity or peer coding agents (Claude Code, Codex CLI, Cursor, Windsurf, OpenCode).
- **What they care about most**: Verifiable under-the-hood mechanics, exact setup prerequisites and toolchains, concrete failure/bypass traces, balanced external research (both supporting and contradicting), and clear upstream credits without marketing fluff.

### Goals
- Convert `docs/deep-dive.html` into a clean **Series Catalog Hub** linking `Part 0` through `Part 10` plus an **Imported Plugins Strip** for `/deep-research`, `/gemini-frontend-design`, and `/floorplan`.
- Relocate Part 1 cleanly to `docs/deep-dive-front-doors.html` with legacy `#anchor` redirects on `docs/deep-dive.html`, keeping `docs/deep-dive-front-doors-rules-enforcement.md` untouched as canonical truth.
- Author `Part 0` (Setup & Harness Bootstrap across all `5` locked setup domains) and `Parts 2–10` (all `9` `/flow-*` skills) at full Part-1 depth using a shared zero-dependency **Standardized Interactive Kit** (`docs/deep-dive-kit.js` + `docs/deep-dive-series-manifest.js`) layered on `docs/showcase-shared.js`.
- Keep existing plain-language `docs/install.html` and `docs/security.html` intact while cross-linking them to `docs/deep-dive-setup.html` and `docs/deep-dive-security-audit.html`.
- Execute implementation cleanly via a **Two-Stage `/swarm` + Gemini Carbon Pipeline** (`Wave 0` Foundation -> `Stage 1` Gemini Carbon committed research dossiers -> `Stage 2` parallel isolated 4-file installment authoring -> `Wave 3` Coordinator activation, map sync & verification).

### Explicit Non-Goals / Deferred Scope
- Standalone deep-dive pages for the `3` imported plugins (`deep-research`, `gemini-frontend-design`, `floorplan` — Hub summary strip + direct upstream links only).
- Modifying any `/flow-*` plugin `SKILL.md`, `rules/`, or `plugin.json` behavior during documentation authoring.
- Rewriting or replacing existing plain-language showcase docs (`docs/index.html` existing copy, `docs/install.html`, `docs/security.html`, `docs/vibe-coding-research.md`, `docs/ai-development-playbook.md`).
- Multi-language translations or regional localization (English-only).
- Server-side backend, build bundlers, frameworks, or npm runtime dependencies.

### Anti-Goals
- Hallucinated, unverifiable, or dead external URLs, or one-sided promotion omitting contradicting/nuance engineering evidence.
- Skill-fact drift (documenting modes, rules, flags, or file paths that contradict live `plugins/flow-*/` files).
- Top navigation bar overflow or multi-line wrapping on desktop/laptop widths (`>= 921px`).
- Merge conflicts caused by multiple parallel `/swarm` workers editing shared files.
- Slowing down `scripts/save-guard.sh` with live network fetches or breaking `file://` offline viewing.

### Hard Boundaries & Confirmation Gates
- **Never**:
  - Never modify `plugins/**` behavior, rules, or manifests while writing deep-dive documentation.
  - Never overwrite existing plain-language copy in `docs/install.html`, `docs/security.html`, `docs/index.html`, `docs/vibe-coding-research.md`, or `docs/ai-development-playbook.md` (`install.html` and `security.html` receive non-destructive cross-links only).
  - Never alter the canonical body content of `docs/deep-dive-front-doors-rules-enforcement.md` (governed by immutable spec `docs/specs/deep-dive-front-doors-rules-enforcement-requirements.md` `v1.4`).
  - Never introduce `innerHTML`, `eval`, `vm`, `new Function`, or npm runtime dependencies.
  - Never fabricate external citations or bypass `scripts/save-guard.sh` (`--no-verify`).
- **Never without my yes**:
  - Never run `git push` or publish changes to GitHub Pages without explicit user approval.
  - Never silently substitute another model if **Gemini Carbon** is unavailable or quota-limited during `/swarm` Stage 1; pause and ask the user.
  - Never delete existing `docs/` files without explicit user confirmation.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Static Web (`GitHub Pages` at `https://kmbrady1a-prog.github.io/Gemini-Skills/` + local offline `file://` viewing across Windows/macOS/Linux desktop and mobile viewports) + local Node.js (`>= 18`) / PowerShell / Git Bash verification tooling.
- **Stack / Integration Context**:
  - Existing zero-dependency static showcase stack: `docs/styles.css` (`:root` design tokens, 2-font typography, responsive rules), `docs/showcase-shared.js` (`window.FlowShowcase` Front Door: safe `textContent` DOM helpers, `isSafeHref`, chrome binding, roving-`tabindex` ARIA tabs, `file://`-safe copy, GFM-table reader modal), `scripts/check-deep-dive-parity.mjs`, `scripts/validate-suite.ps1`, and `scripts/save-guard.sh`.
  - New Coordinator-owned shared Front Doors introduced in Wave 0:
    - `docs/deep-dive-series-manifest.js` (`window.FLOW_DEEP_DIVE_MANIFEST`): Single registry of all `11` parts (`Part 0`–`Part 10`) + `3` imported plugins powering both the Hub (`docs/deep-dive.html`) and the persistent Series Bar on every installment page.
    - `docs/deep-dive-kit.js` (`window.FlowDeepDiveKit`): Standardized interactive page engine layered on `window.FlowShowcase` that mounts a full interactive deep dive from an isolated per-slug data module (`docs/deep-dive-<slug>-data.js`) and offline Markdown bundle (`docs/deep-dive-<slug>-md.js`).
  - Strict Per-Worker Isolation: Every Stage-1 Gemini Carbon worker writes **only** `docs/research/deep-dive-<slug>-dossier.md`; every Stage-2 author worker writes **only** its assigned slug's `4` files (`docs/deep-dive-<slug>.md`, `docs/deep-dive-<slug>.html`, `docs/deep-dive-<slug>-data.js`, `docs/deep-dive-<slug>-md.js`).
- **Languages & Regions**: No — English-only documentation across all deep dives and research dossiers (matching Part 1).

### System / Workflow Diagrams

```mermaid
flowchart TD
    W0["Wave 0 (Coordinator): Hub + Kit + Manifest + Part 1 Relocation + Generalized Parity"] --> W1["Stage 1 (Swarm - Gemini Carbon): 10 Parallel Research Dossiers (docs/research/)"]
    W1 --> G1["Gate: node scripts/check-deep-dive-parity.mjs --dossier-only --all"]
    G1 --> W2["Stage 2 (Swarm - Authors): 10 Isolated 4-File Bundles (.md, .html, -data.js, -md.js)"]
    W2 --> G2["Gate: node scripts/check-deep-dive-parity.mjs --slug <slug> --full"]
    G2 --> W3["Wave 3 (Coordinator): Activate Manifest + PROJECT_MAP + README + save-guard.sh + Browser Sweep"]
```

---

## 3. Functional Requirements, Key Entities & Vertical Slices

### Key Entities & Rules

| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Transition Rules |
| :--- | :--- | :--- | :--- |
| `SeriesManifestEntry` | `partNumber: int (req), slug: string (req), command: string (req), title: string (req), stage: enum (req), status: enum (req), pageHref: string (req), mdHref: string (req), bundleGlobal: string (req), summary: string (req), credits: array (req), prevSlug: string (nullable), nextSlug: string (nullable)` | `partNumber: 0..10; slug: kebab-case; stage: [Bootstrap \| Foundation \| Design \| Build \| Harden \| Ship]; status: [live \| upcoming]; summary <= 220 chars` | `upcoming -> live` (Coordinator-only in Wave 3 after `--full` passes) |
| `ImportedPluginEntry` | `command: string (req), name: string (req), sourceRepo: string (req), sourceUrl: string (req), license: string (req), summary: string (req)` | `sourceUrl: https:// only; summary <= 180 chars` | Static read-only Hub strip |
| `ResearchDossier` | `slug: string (req), modelUsed: string (req), researchedDate: string (req), sources: array (req), breakEvenRows: array (req)` | `modelUsed: "Gemini Carbon"; researchedDate: YYYY-MM-DD; sources: 4..6 items (url: https://, stance: Supporting \| Contradicting / Nuance, authorDate, finding, response); breakEvenRows: >= 3` | `Draft -> Parity-Verified` (`--dossier-only --all`) |
| `InstallmentDataBundle` | `slug: string (req), hero: object (req), switcher: object (req), matrix: object (req), traces: array (req), evidenceRows: array (req), breakEvenRows: array (req), credits: array (req), mdGlobalName: string (req)` | `traces: 3..5 scenarios; evidenceRows: 4..6 matching dossier & .md; breakEvenRows: >= 3` | Authored per slug in Stage 2; validated via `--slug <slug> --full` |
| `OfflineMarkdownBundle` | `path: docs/deep-dive-<slug>-md.js, assignment: window.<BUNDLE_GLOBAL> = <JSON string>;` | Static comment + single `window.<ID> = <JSON string>;` statement only (zero `eval`/`vm`) | Generated via `node scripts/check-deep-dive-parity.mjs --sync-bundle --slug <slug>` |

### Canonical 11-Part Roster & 3 Imported Plugins

| Part | Slug | Subject / Command | Stage | Per-Slug Isolated Files | Live Ground Truth Source | Upstream Credits & Cross-Links |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Part 0** | `setup` | Setup & Harness Bootstrap *(Start Here)* | `Bootstrap` | `docs/deep-dive-setup.{md,html,-data.js,-md.js}`, `docs/research/deep-dive-setup-dossier.md` (`FLOW_DEEP_DIVE_SETUP_MD`) | `scripts/sync-plugins.ps1`, `scripts/validate-suite.ps1`, `scripts/save-guard.sh`, `plugins/flow-refactor-audit/rules/day-0-greenfield.md`, `docs/install.html`, `docs/install.js`, `README.md` | `AI with Surya` (`Xj8qsdO79SU`), `Built, Not Coded`; cross-linked from `docs/install.html` |
| **Part 1** | `front-doors` | Shared Front Doors, Global Rules & Enforcement *(Relocated)* | `Foundation` | `docs/deep-dive-front-doors-rules-enforcement.md` *(immutable body)*, `docs/deep-dive-front-doors.html`, `docs/deep-dive-front-doors.js`, `docs/deep-dive-md.js` (`FLOW_DEEP_DIVE_MD`) | Part 1 spec (`v1.4`), `4` `AGENTS.md` + `7` `model_decision` rules | Part 1's existing `9` verified URLs preserved; legacy `#hash` redirect from `docs/deep-dive.html` |
| **Part 2** | `discuss-design` | `/flow-discuss-design` | `Design` | `docs/deep-dive-discuss-design.{md,html,-data.js,-md.js}`, `docs/research/deep-dive-discuss-design-dossier.md` (`FLOW_DEEP_DIVE_DISCUSS_DESIGN_MD`) | `plugins/flow-discuss-design/`, `docs/specs/flow-discuss-design-requirements.md` | `GitHub Spec Kit` (MIT), `Obra Superpowers` (MIT), `Built, Not Coded` |
| **Part 3** | `spec-check` | `/flow-spec-check` | `Design` | `docs/deep-dive-spec-check.{md,html,-data.js,-md.js}`, `docs/research/deep-dive-spec-check-dossier.md` (`FLOW_DEEP_DIVE_SPEC_CHECK_MD`) | `plugins/flow-spec-check/`, `docs/specs/flow-spec-check-requirements.md` | **Prominent**: `google/elephant-goldfish-model` (Apache-2.0), `addyosmani/agent-skills` (MIT), `obra/superpowers` (MIT) |
| **Part 4** | `project-map` | `/flow-project-map` | `Foundation` | `docs/deep-dive-project-map.{md,html,-data.js,-md.js}`, `docs/research/deep-dive-project-map-dossier.md` (`FLOW_DEEP_DIVE_PROJECT_MAP_MD`) | `plugins/flow-project-map/`, `docs/specs/flow-project-map-requirements.md`, `docs/specs/flow-readiness-tracking-requirements.md` | Spec-Driven Dev (`Bfbe3BH0fa8`), `Graphify`, `RepoMesh`, `AI with Surya` |
| **Part 5** | `plan` | `/flow-plan` | `Build` | `docs/deep-dive-plan.{md,html,-data.js,-md.js}`, `docs/research/deep-dive-plan-dossier.md` (`FLOW_DEEP_DIVE_PLAN_MD`) | `plugins/flow-plan/`, `plugins/flow-spec-check/rules/reliability-loop.md`, `docs/specs/flow-plan-requirements.md` | `GitHub Spec Kit` (MIT), `Obra Superpowers` (MIT), `Built, Not Coded` |
| **Part 6** | `research-resolve` | `/flow-research-resolve` | `Build` | `docs/deep-dive-research-resolve.{md,html,-data.js,-md.js}`, `docs/research/deep-dive-research-resolve-dossier.md` (`FLOW_DEEP_DIVE_RESEARCH_RESOLVE_MD`) | `plugins/flow-research-resolve/`, `docs/specs/flow-research-resolve-requirements.md` | Antigravity Plan Approval Gate & `"Try it safely first"` off-index experiments |
| **Part 7** | `debug` | `/flow-debug` | `Build` | `docs/deep-dive-debug.{md,html,-data.js,-md.js}`, `docs/research/deep-dive-debug-dossier.md` (`FLOW_DEEP_DIVE_DEBUG_MD`) | `plugins/flow-debug/`, `plugins/flow-spec-check/rules/reliability-loop.md`, `docs/specs/flow-debug-requirements.md` | `addyosmani/agent-skills` (MIT), `obra/superpowers` (MIT) — Prove-It & bounded triage |
| **Part 8** | `refactor-audit` | `/flow-refactor-audit` | `Harden` | `docs/deep-dive-refactor-audit.{md,html,-data.js,-md.js}`, `docs/research/deep-dive-refactor-audit-dossier.md` (`FLOW_DEEP_DIVE_REFACTOR_AUDIT_MD`) | `plugins/flow-refactor-audit/`, `docs/specs/flow-refactor-audit-requirements.md` | Shared Front Doors, explicit state unions, characterization tests & Scoped Ratchet |
| **Part 9** | `security-audit` | `/flow-security-audit` | `Harden` | `docs/deep-dive-security-audit.{md,html,-data.js,-md.js}`, `docs/research/deep-dive-security-audit-dossier.md` (`FLOW_DEEP_DIVE_SECURITY_AUDIT_MD`) | `plugins/flow-security-audit/`, `docs/security.html`, `docs/specs/flow-security-audit-requirements.md` | `addyosmani/agent-skills` (MIT — STRIDE & Three-Tier Boundary); cross-linked from `docs/security.html` |
| **Part 10** | `qa` | `/flow-qa` | `Ship` | `docs/deep-dive-qa.{md,html,-data.js,-md.js}`, `docs/research/deep-dive-qa-dossier.md` (`FLOW_DEEP_DIVE_QA_MD`) | `plugins/flow-qa/`, `docs/specs/flow-qa-requirements.md` | 3-Tier Test Oracle, Playwright/axe/Core Web Vitals sweep, `ready-*` -> `live-*` gate |

**Hub Imported Plugins Strip** *(rendered on `docs/deep-dive.html` only; concise summary + license + direct upstream link)*:
- `/deep-research` — [`google-gemini/demolab/skills/deep-research`](https://github.com/google-gemini/demolab/tree/main/skills/deep-research) (Apache-2.0)
- `/gemini-frontend-design` — [`google-gemini/demolab/skills/gemini-frontend-design`](https://github.com/google-gemini/demolab/tree/main/skills/gemini-frontend-design) (Apache-2.0)
- `/floorplan` — [`haydenschmitty/floorplan`](https://github.com/haydenschmitty/floorplan) (v0.11.0, MIT)

### Iterative Vertical Slices (`Now / Next / Later`)

- **`Now (Slice 1 — Complete 11-Part Series Mega-Slice via 4 Ordered Internal Swarm Waves)`**:

  - [x] **`DDS-REQ-01` — Series Catalog Hub & Part 1 Relocation**: Convert `docs/deep-dive.html` into a dedicated **Series Catalog Hub** with stage filter chips (`All`, `Bootstrap`, `Foundation`, `Design`, `Build`, `Harden`, `Ship`), Part `0`–`10` entry cards (showing Part #, command, stage, status, summary, and links to both the interactive page and raw `.md`), the `3`-item **Imported Plugins Strip**, **Recommended Reading Tracks (`#reading-paths`)** (`3` curated tracks below the strip), and legacy hash forwarding (`#architecture`, `#front-doors`, `#three-layer-rules`, `#stack-guards`, `#enforcement-matrix`, `#adversarial-traces`, `#external-evidence`, `#break-even` -> `./deep-dive-front-doors.html<hash>`). Relocate Part 1's interactive showcase cleanly to `docs/deep-dive-front-doors.html` (including a `Part 0` row in Part 1's interactive `SERIES_ROADMAP` in `docs/deep-dive-front-doors.js`) while keeping `docs/deep-dive-front-doors-rules-enforcement.md` body content unchanged. *(Verified via `test-deep-dive-parity.mjs` + headless Chrome `file://` Hub/redirect sweep — automated checks passed; visual UI screenshots staged for user confirmation.)*
    - **Given** a user opens `docs/deep-dive.html`, **When** the page loads or a stage filter chip is selected, **Then** the Hub displays matching cards across Parts `0`–`10` (with an explicit empty-filter fallback if zero match) plus all `3` Imported Plugins with upstream links.
    - **Given** a user visits a legacy Part 1 bookmark such as `docs/deep-dive.html#stack-guards`, **When** Hub initialization runs, **Then** the browser routes directly to `./deep-dive-front-doors.html#stack-guards` without losing the anchor.

  - [x] **`DDS-REQ-02` — Shared Series Manifest & Standardized Interactive Kit**: Implement Coordinator-owned `docs/deep-dive-series-manifest.js` (`window.FLOW_DEEP_DIVE_MANIFEST`) and `docs/deep-dive-kit.js` (`window.FlowDeepDiveKit`) layered on `docs/showcase-shared.js`, rendering standardized interactive modules from any installment's `-data.js` and `-md.js`: persistent top and bottom Series Bars (`#series-bar-slot` and `#series-bar-bottom-slot` with `Previous / Series Hub / Next`, disabled boundary states, and accessible `Part 0–10` jump `<select>`), Mode/Path/Config Switcher (roving-`tabindex` ARIA tabs + `file://`-safe Copy button + "What it does" / "Blind spot" notes), Filterable Matrix (category/tier filter chips + badge-colored rows + empty-filter state), Interactive Trace Explorer (`3–5` raw-attempt vs. skill-gate scenarios), External Evidence + Break-Even tables, Upstream Attribution & Credits block, and GFM Reader Modal (using `window.<BUNDLE_GLOBAL>` offline fallback). *(Verified via `--all --full` + headless Chrome `file://` sweep across all `11` pages — automated checks passed; visual UI screenshots staged for user confirmation.)*
    - **Given** any installment page loads `showcase-shared.js`, `deep-dive-series-manifest.js`, `deep-dive-kit.js`, `deep-dive-<slug>-data.js`, and `deep-dive-<slug>-md.js`, **When** the DOM initializes over `file://` or HTTP, **Then** every interactive widget, Series Bar jump, Copy control, and GFM Reader Modal functions with `0` runtime console errors.

  - [x] **`DDS-REQ-03` — Clean Subpage Navigation & Non-Destructive Cross-Linking**: Give every standalone Deep Dive page (`Part 0`–`Part 10`) a clean single-row top navigation bar (`Home`, `Series Hub`, `Security`, `Install` + local page section jumps) paired with the persistent Series Bar, and add non-destructive developer deep-dive links on `docs/install.html` (`-> ./deep-dive-setup.html`) and `docs/security.html` (`-> ./deep-dive-security-audit.html`) without modifying their plain-language body content. *(Verified via `1440px`/`1024px`/`921px`/`375px` headless viewport sweep + `git diff` — automated checks passed; visual UI screenshots staged for user confirmation.)*
    - **Given** a browser renders any `docs/deep-dive*.html` page at width `>= 921px`, **When** inspecting the top header, **Then** all navigation pills remain on a single horizontal row without overflow, collapsing into the mobile drawer only at `<= 920px`.
    - **Given** `docs/install.html` and `docs/security.html` are updated in Wave 0, **When** diffing against their pre-change state, **Then** existing plain-language sections remain intact and the new cross-links resolve cleanly via relative `./` paths.

  - [x] **`DDS-REQ-04` — Part 0: Setup & Harness Bootstrap Technical Deep Dive**: Author `docs/deep-dive-setup.md` and its interactive page bundle (`docs/deep-dive-setup.html`, `-data.js`, `-md.js`) covering all `5` locked setup domains: (1) Antigravity plugin install, `scripts/sync-plugins.ps1` (`PushToGlobal`/`PullFromGlobal`), and `scripts/validate-suite.ps1` parity checks; (2) Day-0 / Slice `#0` workspace bootstrap (`GEMINI.md`, `docs/PROJECT_MAP.md`, `scripts/save-guard.sh` pre-commit hook wiring, mechanical Front-Door linters); (3) per-skill external prerequisites & optional toolchains (Git, Node `18+`, PowerShell / Git Bash, Playwright + axe for `/flow-qa`, Firebase emulator for `/flow-security-audit`, `Model: "flash"` pinning vs. `all-frontier`); (4) cross-agent portability & conversion architecture (Claude Code, Codex CLI, Cursor, Windsurf, OpenCode); and (5) quota, prompt-cache prefix hygiene, and between-chat plugin/MCP toggle discipline. *(Verified via `--slug setup --full` + ground-truth audit.)*
    - **Given** a developer inspects `docs/deep-dive-setup.md` and `docs/deep-dive-setup.html`, **When** verifying every script path, flag, and prerequisite against `scripts/`, `README.md`, and `plugins/flow-refactor-audit/rules/day-0-greenfield.md`, **Then** all `5` setup domains are thoroughly documented with `3–5` setup/misconfiguration traces, `4–6` verified pro/con external sources, and zero invented commands.

  - [x] **`DDS-REQ-05` — Parts 2–10: Full Technical Deep Dives for All 9 `/flow-*` Skills**: Author `9` isolated technical deep-dive bundles (`discuss-design`, `spec-check`, `project-map`, `plan`, `research-resolve`, `debug`, `refactor-audit`, `security-audit`, `qa`). Each installment must be grounded in its live `plugins/flow-<name>/` (`SKILL.md`, `references/`, `rules/`) and `docs/specs/flow-<name>-requirements.md` and deliver: why the skill is needed, under-the-hood mechanics & enforcement tiers, modes/paths/rules, skill-specific setup prerequisites, `3–5` real failure/bypass traces, `4–6` verified pro/con external sources from its Stage-1 dossier, a Break-Even / When-to-Skip matrix, and Upstream Attribution & Credits. *(Verified via `--all --full` across all `9` skill bundles.)*
    - **Given** any installment `Part 2`–`Part 10`, **When** verified against live `plugins/flow-<name>/` and its `docs/research/deep-dive-<slug>-dossier.md`, **Then** documented modes, rule files, guardrails, traces, and external citations match 1:1 with zero fabricated capabilities.

  - [x] **`DDS-REQ-06` — Prominent Upstream Credits & Imported Plugins Strip**: Render an explicit **Upstream Attribution & Credits** section (upstream repo name, clickable verified `https://` URL, license, and adapted mechanisms) in both the `.md` paper and interactive page of every adapted skill — prominently crediting in Part 3 (`/flow-spec-check`) `google/elephant-goldfish-model` (Apache-2.0), `addyosmani/agent-skills` (MIT), and `obra/superpowers` (MIT) — and render the compact **Imported Plugins Strip** on `docs/deep-dive.html` summarizing `/deep-research`, `/gemini-frontend-design`, and `/floorplan` with direct upstream source links. *(Verified via `--all --full` + `test-deep-dive-parity.mjs` + headless Hub sweep — automated checks passed; visual UI screenshots staged for user confirmation.)*
    - **Given** a visitor views `docs/deep-dive.html` or `docs/deep-dive-spec-check.html`, **When** checking credits and imported plugin links, **Then** every adapted upstream repo and imported plugin displays accurate license metadata and working `https://` attribution URLs.

  - [x] **`DDS-REQ-07` — Committed Stage-1 Gemini Carbon Research Dossiers**: Produce and commit `10` permanent dossiers (`docs/research/deep-dive-<slug>-dossier.md` for `setup` and `Parts 2–10`) authored by **Gemini Carbon** workers during Stage 1. Each dossier must record `modelUsed: Gemini Carbon`, ISO research date, `4–6` unique live-verified `https://` primary sources with a mandatory mix of `Supporting` and `Contradicting / Nuance` stances, exact author/org + publication date, key empirical finding, `/flow-*` architectural response, and `>= 3` Break-Even / When-to-Skip rows. *(Verified via `node scripts/check-deep-dive-parity.mjs --dossier-only --all`.)*
    - **Given** Stage 1 completes across all `10` slugs, **When** `node scripts/check-deep-dive-parity.mjs --dossier-only --all` runs, **Then** all `10` dossiers pass schema, URL format (`https://`), count (`4–6`), and dual-stance (`Supporting` + `Contradicting / Nuance`) checks with `0` errors.

  - [x] **`DDS-REQ-08` — Two-Stage `/swarm` Orchestration & File-Ownership Isolation Contract**: Execute Slice 1 across `4` strict internal waves:
    1. **Wave 0 (Coordinator — Sequential)**: Build `docs/deep-dive.html` Hub, relocate Part 1 (`docs/deep-dive-front-doors.html`), create `docs/deep-dive-series-manifest.js` + `docs/deep-dive-kit.js`, generalize `scripts/check-deep-dive-parity.mjs`, add non-destructive cross-links to `docs/install.html` and `docs/security.html`, and verify `save-guard.sh` green before spawning any workers.
    2. **Wave 1 / Stage 1 (Swarm — `Gemini Carbon` Research Workers)**: Spawn parallel workers pinned to **Gemini Carbon** (verifying exact model ID via `swarm(action:"models", all:true)` first; pause and ask user if unavailable), each owning ONLY `docs/research/deep-dive-<slug>-dossier.md`; gate completion on `--dossier-only --all`.
    3. **Wave 2 / Stage 2 (Swarm — Author Workers)**: Spawn parallel workers (e.g., two waves of `5` to avoid quota/rate spikes), each reading ONLY its Stage-1 dossier + live `plugins/` + `docs/specs/` + `docs/deep-dive-kit.js` schema, and writing ONLY its assigned slug's `4` files (`docs/deep-dive-<slug>.md`, `.html`, `-data.js`, `-md.js` via `--sync-bundle --slug <slug>`); gate each worker on `--slug <slug> --full`.
    4. **Wave 3 (Coordinator — Integration & Verification)**: Flip all `10` new entries in `docs/deep-dive-series-manifest.js` from `upcoming` to `live`, update `scripts/save-guard.sh`, `docs/PROJECT_MAP.md`, and `README.md`, and run full `save-guard.sh`, negative drift test, and multi-page headless Chrome `file://` sweep. *(Executed cleanly across 4 gated waves with 0 overlapping worker writes.)*
    - **Given** Stage 1 or Stage 2 workers execute in parallel, **When** auditing touched file sets per worker, **Then** zero parallel workers write to overlapping paths and zero workers modify shared Coordinator files.

  - [x] **`DDS-REQ-09` — Generalized Multi-Page Parity Validator & Save-Guard Integration**: Upgrade `scripts/check-deep-dive-parity.mjs` to support `--all`, `--slug <slug>`, `--dossier-only`, `--sync-bundle`, `--md-only`, and `--full` across all `11` installments (while maintaining backward compatibility with Part 1's existing invariants). Validate static zero-`eval` `JSON.parse` bundle syntax, dossier `<->` `.md` `<->` `-data.js` URL and stance parity, manifest file existence, include the permanent `node:test` acceptance suite (`scripts/test-deep-dive-parity.mjs`), and update `scripts/save-guard.sh` to run `node --check` on all `docs/*.js` and `scripts/*.mjs` plus both `node scripts/check-deep-dive-parity.mjs --all --full` and `node scripts/test-deep-dive-parity.mjs` in `CMD_TEST`. *(Verified via `test-deep-dive-parity.mjs` 5/5 + `save-guard.sh` exit 0 in `~8.2s`.)*
    - **Given** any dossier, `.md`, `-data.js`, `-md.js`, or manifest entry drifts (e.g., mismatched URL, missing stance balance, unsynced bundle, or `eval`/`innerHTML` injection), **When** `node scripts/check-deep-dive-parity.mjs --all --full` or `scripts/save-guard.sh` runs offline, **Then** it exits non-zero citing the exact failing slug and rule.

  - [x] **`DDS-REQ-10` — Documentation & Structural Map Synchronization**: In Wave 3, update `docs/PROJECT_MAP.md` (registering `docs/deep-dive-kit.js`, `docs/deep-dive-series-manifest.js`, `docs/research/`, `docs/specs/deep-dive-series-requirements.md`, and the deep-dive pages using concise grouped/1-line entries that stay strictly `<= 200` lines with every listed path case-exact) and sync `README.md` directory tree and links. *(Verified via `validate-suite.ps1`: 98/200 lines, 128 case-exact paths, 43/43 watched files mapped.)*
    - **Given** Wave 3 updates `docs/PROJECT_MAP.md` and `README.md`, **When** `powershell -ExecutionPolicy Bypass -File .\scripts\validate-suite.ps1` executes, **Then** it exits `0` with `docs/PROJECT_MAP.md <= 200` lines, `0` case-mismatch/ghost paths, and `0` unmapped watched structural files.

- **`Next (Slice 2)`**:
  - [ ] Optional live HTTP link-checker script or `/flow-qa` Mode 4 pre-publish sweep prior to pushing `main` to GitHub Pages (only upon explicit user request).

- **`Later`**:
  - [ ] Periodic refresh of Stage-1 research dossiers as new 2027+ empirical AI-engineering studies emerge.

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`DDS-NFR-01` — Zero-Dependency, Zero-`innerHTML`, Zero-`eval` Security Hygiene**
  - **Description**: Keep the entire static web showcase free of npm dependencies, `innerHTML` sinks, and `eval`/`vm` execution so both browser rendering and Node parity validation stay immune to DOM XSS and script injection.
  - **Acceptance Criteria**:
    - All DOM creation in `docs/deep-dive-kit.js`, `docs/deep-dive-series-manifest.js`, and Hub scripts uses `window.FlowShowcase` `textContent`/`el` helpers and `isSafeHref`; zero occurrences of `innerHTML`, `outerHTML`, `eval(`, or `new Function(`.
    - Every `docs/deep-dive-<slug>-md.js` bundle passes static regex + `JSON.parse` validation without executing JavaScript.

- **`DDS-NFR-02` — Offline `file://` Parity & GitHub Pages Relative-Link Integrity**
  - **Description**: Every page, Series Bar navigation jump, legacy `#hash` redirect, Copy action, and GFM Reader Modal must work identically when opened locally from disk (`file://`) and when hosted on GitHub Pages (`./` relative paths, zero root-relative `/docs/...` links).
  - **Acceptance Criteria**:
    - Headless Chrome verification over `file://` confirms Hub + all `11` deep-dive pages render with `0` console/page/CORS errors and functional offline Reader Modals.

- **`DDS-NFR-03` — Responsive Single-Row Desktop Nav (`>= 921px`) & Accessibility**
  - **Description**: Preserve visual consistency with `docs/styles.css` tokens, keep top navigation strictly on one horizontal row at `>= 921px` (mobile drawer `<= 920px`), and enforce full keyboard/ARIA accessibility across all interactive modules.
  - **Acceptance Criteria**:
    - Headless multi-viewport sweep (`1440px`, `1024px`, `921px`, `375px`) confirms `0` header multi-line wrapping at `>= 921px`, `0` horizontal scroll overflow, roving-`tabindex` keyboard tabs with `aria-controls`, modal focus trapping, and keyboard-operable Series Bar navigation.

- **`DDS-NFR-04` — Fast Deterministic Local Pre-Commit Check**
  - **Description**: Keep `scripts/save-guard.sh` strictly offline and deterministic (zero live HTTP requests) so pre-commit verification completes quickly across all `11` installments without flaky network failures.
  - **Acceptance Criteria**:
    - `C:\Program Files\Git\bin\sh.exe scripts/save-guard.sh` executes offline with exit `0` on a clean tree and fails fast (exit `!= 0`) on a negative drift test.

- **`DDS-NFR-05` — Ground-Truth Accuracy & Citation Integrity**
  - **Description**: Prevent documentation drift and citation hallucination by grounding every technical claim in live `plugins/flow-*/` files and every external source in a Gemini Carbon Stage-1 dossier with balanced pro/con representation.
  - **Acceptance Criteria**:
    - Every new installment (`Part 0` and `Parts 2–10`) contains `4–6` verified `https://` URLs matching its committed dossier, including both `Supporting` and `Contradicting / Nuance` rows, plus a `>= 3`-row Break-Even / When-to-Skip table.

- **`DDS-NFR-06` — Strict Non-Destructive Preservation of Plain-Language Docs & Plugin Code**
  - **Description**: Ensure expanding the developer deep-dive series never regresses or alters working `/flow-*` skills, global rules, Part 1's canonical `.md` paper, or plain-language beginner documentation.
  - **Acceptance Criteria**:
    - Final `git diff --name-only` contains `0` changes under `plugins/`, `docs/vibe-coding-research.md`, `docs/ai-development-playbook.md`, or `docs/deep-dive-front-doors-rules-enforcement.md`, and preserves all existing plain-language sections in `docs/install.html` and `docs/security.html`.

---

## 5. Domain Knowledge, External Data Sources & References

- **Verified Upstream Credits & Licenses (from `docs/data.js`, `plugins/*/README.md`, and `goldfish-lenses.md`)**:
  - **Google Elephant-Goldfish Model** (`https://github.com/google/elephant-goldfish-model`, Apache-2.0) — Zero-history Goldfish isolation, Paraphrase-First Comprehension, Zoom-Out/YAGNI, Design Critic, Inventive Catalyst (TRIZ), and Drift taxonomy adapted in `/flow-spec-check`.
  - **Addy Osmani Agent Skills** (`https://github.com/addyosmani/agent-skills`, MIT) — Execution Floor Guard, Anti-Rationalization, Standing Definition of Done, Doubt-Driven adversarial disproof, STRIDE threat modeling, and Three-Tier Security Boundary adapted in `/flow-spec-check` and `/flow-security-audit`.
  - **GitHub Spec Kit** (`https://github.com/github/spec-kit`, MIT) — Vertical slices, constrained Key Entities propagation, Complexity Tracking, verification-backed `[x]` convergence, and living-spec evolution adapted in `/flow-discuss-design` and `/flow-plan`.
  - **Obra Superpowers** (`https://github.com/obra/superpowers`, MIT) — Trigger-only `SKILL.md` descriptions, `"Name the Break"` test-quality guardrails, anti-sycophancy / clarify-all review rigor, Anti-Goals, Review Focus edge cases, and repo-local Skill TDD adapted across `/flow-spec-check`, `/flow-plan`, and `/flow-discuss-design`.
  - **Google Gemini DemoLab** (`https://github.com/google-gemini/demolab`, Apache-2.0) — Verbatim upstream source of imported `/deep-research` and `/gemini-frontend-design`.
  - **Floorplan** (`https://github.com/haydenschmitty/floorplan`, v0.11.0, MIT) — Verbatim upstream source of imported `/floorplan`.
  - **AI with Surya** (`https://www.youtube.com/watch?v=Xj8qsdO79SU`, Video Guide) — 4× quota comparison and 5 Antigravity prompt-caching/plugin-hygiene practices adapted in Part 0 Setup and `/flow-project-map`.
  - **Built, Not Coded** (`https://builtnotcoded.com/free`, Reference) — Pre-build sanity, error blast-radius, testable Hard Boundaries, scope triage, Zero Silent Product Additions, and Riskiest Step checks adapted in `/flow-discuss-design` and `/flow-plan`.
  - **Spec-Driven Development Talk & Evaluated Graph Tools** (`https://www.youtube.com/watch?v=Bfbe3BH0fa8`, `Graphify`, `RepoMesh`, Reference) — Anti-ceremony framing and context-kit trade-off comparisons informing `/flow-project-map`.
- **Stage-1 External Research Sources**: To be retrieved and live-verified by **Gemini Carbon** workers during `/swarm` Stage 1 (`10` dossiers at `docs/research/deep-dive-<slug>-dossier.md`, `4–6` verified `https://` primary sources per installment).

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale |
| :--- | :--- | :--- |
| Hub & Part 1 Layout | Convert `docs/deep-dive.html` into clean Series Catalog Hub; relocate Part 1 to `docs/deep-dive-front-doors.html` with `#hash` redirects | Prevents top-bar clutter across `11` parts, gives visitors a scannable catalog entry point, and preserves existing Part 1 anchor links without breakage. |
| Setup Placement & Scope | `Part 0` (`Start Here`) before Parts `1–10` covering all `5` locked domains; keep `docs/install.html` and `docs/security.html` intact with cross-links | Gives technical evaluators full harness/toolchain/caching setup depth upfront while keeping plain-language onboarding pages untouched. |
| Imported Plugins & Upstream Credits | Hub strip for the `3` verbatim imports (`/deep-research`, `/gemini-frontend-design`, `/floorplan`) + explicit Attribution sections inside every adapted skill (especially `/flow-spec-check`) | Accurately reflects codebase provenance (`flow-spec-check` adapts `3` OSS repos rather than being a verbatim import) without bloating the series with duplicate upstream docs. |
| Interactive Architecture | Standardized Interactive Kit (`docs/deep-dive-kit.js` + `docs/deep-dive-series-manifest.js`) driven by isolated per-slug `-data.js` and `-md.js` files | Delivers consistent Part-1 interactive depth across all `11` parts while eliminating shared-file merge conflicts across `10` parallel swarm workers. |
| Research & Swarm Pipeline | Two-Stage Swarm (Wave 0 Foundation -> Stage 1 **Gemini Carbon** committed dossiers -> Stage 2 parallel authors -> Wave 3 Coordinator integration) | Freezes live-verified primary citations on Gemini Carbon before authoring starts and enforces mechanical parity gates between waves. |
| Research Dossier Storage | Commit all `10` dossiers in `docs/research/deep-dive-<slug>-dossier.md` | Provides a permanent, offline-auditable citation trail verified automatically by `check-deep-dive-parity.mjs`. |
| Vertical Slicing | Single Mega-Slice (`Now — Slice 1`) structured into `4` ordered internal swarm waves | Matches user's `/swarm` rollout preference while keeping Wave 0 sequential so parallel workers build on locked shared contracts. |
| Subpage Navigation | Clean single-row top bar (`Home`, `Series Hub`, `Security`, `Install` + local section jumps) + persistent Series Bar (`Prev / Hub / Next` + Part `0–10` jump) | Maintains the single-row `>= 921px` header constraint while making sequential reading and random jumping effortless across `11` parts. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None.

### Unconfirmed Assumptions
- **Gemini Carbon Model ID Check**: Exact `/swarm` model identifier for **Gemini Carbon** will be verified via `swarm(action:"models", all:true)` at execution time; if unavailable or quota-limited, pause and ask the user rather than silently falling back to another model.
- **Language & Region Scope**: All `11` Technical Deep Dives and committed research dossiers remain English-only (matching Part 1).
- **Offline Pre-Commit vs. Live Link Checks**: Live URL reachability is verified during Stage-1 Gemini Carbon web research (and optional QA link sweep), while `scripts/save-guard.sh` stays strictly offline and deterministic.

### Pending Research
- None for Slice 1 (`10` Stage-1 `Gemini Carbon` dossiers completed and committed under `docs/research/deep-dive-*-dossier.md`).

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-17 | `v1.0` | Initial Master Series specification (`DDS-REQ-01`..`10`, `DDS-NFR-01`..`06`) created via `/flow-discuss-design` covering `Part 0`–`Part 10`, Series Catalog Hub, Imported Plugins Strip, Standardized Interactive Kit, and Two-Stage `/swarm` + Gemini Carbon execution contract. |
| 2026-12-17 | `v1.1` | Shipped Slice 1 (`DDS-REQ-01`..`10`, `DDS-NFR-01`..`06`) across Waves 0–3 via `/swarm` (`gemini-4-carbon-high` Stage-1 dossiers + isolated Stage-2 authors); verified `validate-suite.ps1` (`98/200` lines, `43/43` mapped), `test-deep-dive-parity.mjs` (`5/5`), `--dossier-only --all`, `--all --full`, `save-guard.sh`, Mode 3 Doubt review, and headless Chrome `file://` multi-viewport sweep (`1440px`, `1024px`, `921px`, `375px`, `0` console errors across `14` pages). |
| 2026-12-18 | `v1.2` | Synced `/flow-spec-check` Mode 2 Intentional Evolution extras while preserving immutable `DDS-REQ-*`/`DDS-NFR-*` IDs: recorded `#reading-paths` on `docs/deep-dive.html` and `Part 0` row in Part 1's interactive `SERIES_ROADMAP` (`DDS-REQ-01`), bottom Series Bar `#series-bar-bottom-slot` (`DDS-REQ-02`), permanent `scripts/test-deep-dive-parity.mjs` in `save-guard.sh` `CMD_TEST` (`DDS-REQ-09`), and confirmed verified `[x]` status (`automated checks passed; visual UI screenshots staged for user confirmation`). |
