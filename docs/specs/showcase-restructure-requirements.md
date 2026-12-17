# Requirements Specification: GitHub Pages Showcase Restructure (`WorkFlow-Skills`)

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
The GitHub Pages showcase website (`docs/`) currently displays `Gemini-Skills` as its site title/brand, places an interactive 4-stage workbench directly beneath the `"Explore the workflow"` CTA in the hero (duplicating the 4-stage workbench lower down the page), places `"Why AI prototyping breaks down after feature five"` below the fold, and labels the workflow navigation item and section heading as `"Process"`.

**User Profile**:
- **Who**: Developers and AI-assisted builders evaluating or adopting the `/flow-*` workflow skill suite.
- **What they already know / use**: Desktop or mobile web browsers, GitHub, Google Antigravity, or other AI coding agents.
- **What they care about most**: Immediately seeing *why* structured AI workflows prevent prototyping collapse right above the fold, and navigating cleanly across sections (`Workflow`, `Security`, `Install`) without broken links or UI glitches.

### Goals
- Rebrand the showcase site's visible identity from `Gemini-Skills` to `WorkFlow-Skills` (exact capital `F`) across all three HTML pages (`docs/index.html`, `docs/security.html`, `docs/install.html`).
- Remove the duplicated 4-stage workbench card from the hero section so the opening screen leads cleanly with `"Why AI prototyping breaks down after feature five"` inside a framed white card directly beneath `"Explore the workflow"`.
- Rename the `"Process"` navigation button (desktop and mobile) and the Workflow section heading/anchor to `"Workflow"` / `#workflow` while keeping the lower 4-stage interactive workbench intact.
- Update the top showcase banner link text in `README.md` (line 4) from `👉 Open the Live Gemini-Skills Website` to `👉 Open the Live WorkFlow-Skills Website` while keeping the live GitHub Pages URL intact.

### Explicit Non-Goals / Deferred Scope
- Renaming the underlying GitHub repository (`kmbrady1a-prog/Gemini-Skills`), Git clone URLs, or `plugins/` directory names.
- Rewriting body copy, research findings, 4K flowchart PNGs, or the 9 `/flow-*` skill definitions.
- Multi-language or regional localization (confirmed English-only).

### Anti-Goals
- Runtime JavaScript errors after removing `#hero-stage-tabs` / `#hero-stage-panel` that blank out downstream interactive sections.
- Mismatched labels or stale `#process` links between the desktop nav, mobile drawer, hero CTA, and section heading.
- The 64px fixed header overlapping the `"Why AI prototyping breaks down after feature five"` heading when navigating to `#problem`.

### Hard Boundaries & Confirmation Gates
- **Never**: Break live GitHub repository URLs or `git clone` commands (`kmbrady1a-prog/Gemini-Skills`) unless the user explicitly confirms the repository itself is being renamed.
- **Never without my yes**: Rename repository directories, change the GitHub repo URL, or push/publish live changes to GitHub.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Public static GitHub Pages website (desktop and mobile web browsers).
- **Stack / Integration Context**: Vanilla HTML, CSS (`docs/styles.css`), and browser JS (`docs/app.js`, `docs/data.js`, `docs/security.js`, `docs/install.js`) with zero build tooling or external JS frameworks. Dev-only `DebugScreenId` overlays are intentionally omitted on these public showcase pages.
- **Languages & Regions**: No — English-only.

### System / Workflow Diagrams
```mermaid
flowchart TD
    subgraph Before["Before: Current Showcase Top"]
        H1["Header: 'Gemini-Skills' + Nav 'Process' (#process)"] --> Hero1["Hero: Headline + 'Explore the workflow' (#process) + 4-Stage Workbench Card"]
        Hero1 --> Prob1["White Section Band (#problem): 'Why AI prototyping breaks down...'"]
        Prob1 --> Vibe1["Dark Section (#vibe-pitfalls): Vibe Slop"]
    end
    subgraph After["After: Target Showcase Top"]
        H2["Header: 'WorkFlow-Skills' + Nav 'Workflow' (#workflow)"] --> Hero2["Hero on Blue Gradient: Headline + 'Explore the workflow' (#workflow) + Framed White Card '#problem' ('Why AI prototyping breaks down...')"]
        Hero2 --> Vibe2["Dark Section (#vibe-pitfalls): Vibe Slop"]
        Vibe2 --> Wf2["Workflow Section (#workflow): 'The iterative design-and-build workflow' + 4-Stage Workbench"]
    end
```

---

## 3. Functional Requirements, Key Entities & Vertical Slices

### Key Entities & Rules *(Compact Inline Constraints)*
| Surface / Element | Fields / Selectors | Formatting / Casing Rules | Target Behavior |
| :--- | :--- | :--- | :--- |
| Brand Identity (`index.html`, `security.html`, `install.html`) | `<title>`, `.brand`, `.site-footer` label | Exact string `WorkFlow-Skills` (capital `F`) | Display text updated across all 3 pages; `kmbrady1a-prog/Gemini-Skills` repo URLs preserved |
| Hero Workbench (`index.html`, `app.js`) | `#hero-stage-tabs`, `#hero-stage-panel` | Removed from `.hero` | `syncAllStageViews()` renders lower Workflow workbench only with null-safety |
| Problem Card (`index.html`, `styles.css`) | `#problem` inside `.hero` | White framed card (`scroll-margin-top >= 84px`), left-aligned 2-col layout | Replaces hero workbench position; standalone `#problem` `<section>` removed |
| Workflow Nav & Section (`index.html`) | `.nav-links`, `#mobile-drawer`, hero CTA, section `#workflow` | Label `Workflow`, heading `"The iterative design-and-build workflow"`, ID `#workflow` | All internal links updated from `#process` to `#workflow`; 4-stage workbench kept |
| README Showcase Link (`README.md`) | Line 4 `<a>` link text | Exact string `👉 Open the Live WorkFlow-Skills Website` | Link text updated; `https://kmbrady1a-prog.github.io/Gemini-Skills/` URL and line 42 repo heading preserved |

### Iterative Vertical Slices (`Now / Next / Later`)
- **`Now (Slice 1 — MVP)`**:
  - [x] **`WEB-REQ-01` — Site-Wide Brand Rename to `WorkFlow-Skills`**: Update visible `Gemini-Skills` brand text to exact-cased `WorkFlow-Skills` in `<title>`, header `.brand`, and `.site-footer` across `docs/index.html`, `docs/security.html`, and `docs/install.html`, while preserving all `https://github.com/kmbrady1a-prog/Gemini-Skills` links and `git clone` instructions.
    - **Given** a visitor loads `docs/index.html`, `docs/security.html`, or `docs/install.html`, **When** they inspect the browser tab title, top-left header brand, and footer brand text, **Then** each displays `WorkFlow-Skills` while every GitHub repository link and install command still resolves to `kmbrady1a-prog/Gemini-Skills`. *(automated checks + user visual confirmation)*
  - [x] **`WEB-REQ-02` — Remove Hero 4-Stage Workbench & Guard JS**: Remove the `<div class="workbench">` (`#hero-stage-tabs` / `#hero-stage-panel`) from `.hero` in `docs/index.html` and update `syncAllStageViews()` in `docs/app.js` so it binds only the lower Workflow workbench and safely skips missing containers.
    - **Given** a visitor opens `docs/index.html`, **When** `app.js` initializes on load, **Then** no 4-stage workbench appears in the hero, zero JavaScript errors occur, and all interactive features below (Vibe Slop comparator, lower Workflow 4-stage tabs, Flowcharts & lightbox, Playbook prompts & modal) function normally. *(automated checks + user visual confirmation)*
  - [x] **`WEB-REQ-03` — Move "Why AI Prototyping Breaks Down" into Framed Hero Card**: Relocate the `"Why AI prototyping breaks down after feature five"` block (`#problem`) from its standalone `<section>` into a white framed card on the `.hero` blue gradient directly beneath `"Explore the workflow"`, with left-aligned typography, responsive padding, and fixed-header scroll offset, removing the empty `<section>` so `.hero` flows directly into `#vibe-pitfalls`.
    - **Given** a visitor views `docs/index.html` on desktop or mobile, **When** they look directly below `"Explore the workflow"`, **Then** `"Why AI prototyping breaks down after feature five"` renders cleanly inside a framed white card on the hero gradient; and **When** they click `"Problem"` in the header nav, **Then** the viewport scrolls to the card without the 64px fixed header obscuring its heading. *(automated checks + user visual confirmation)*
  - [x] **`WEB-REQ-04` — Rename Header `Process` Nav, Anchor & Workflow Section Heading**: Rename `"Process"` to `"Workflow"` in both desktop `.nav-links` and `#mobile-drawer` in `docs/index.html`, update the section ID and all internal links (desktop nav, mobile drawer, hero `"Explore the workflow"` CTA) from `#process` to `#workflow`, and update the section heading from `"The iterative design-and-build process"` to `"The iterative design-and-build workflow"` while preserving its 4-stage interactive workbench.
    - **Given** a visitor views the desktop header, opens the mobile drawer, or clicks `"Explore the workflow"`, **When** they click `"Workflow"` or the hero CTA, **Then** the browser navigates to `#workflow`, displaying `"The iterative design-and-build workflow"` and working 4-stage interactive tabs. *(automated checks + user visual confirmation)*
  - [x] **`WEB-REQ-05` — Update README Showcase Website Link Text**: Update the top showcase banner link in `README.md` (line 4) from `👉 Open the Live Gemini-Skills Website` to `👉 Open the Live WorkFlow-Skills Website`, while preserving its `https://kmbrady1a-prog.github.io/Gemini-Skills/` href and leaving the repository title (`# Gemini-Skills`) unchanged.
    - **Given** a visitor views `README.md` on GitHub, **When** they read and click the top live website link, **Then** the link text reads `👉 Open the Live WorkFlow-Skills Website` and navigates to `https://kmbrady1a-prog.github.io/Gemini-Skills/`. *(automated checks + user visual confirmation)*
- **`Next (Slice 2)`**:
  - *(None — single focused restructure slice)*
- **`Later`**:
  - *(None)*

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`WEB-NFR-01` — Script Health & Responsive Visual Integrity**
  - **Description**: Removing the duplicated hero workbench and framing `#problem` inside `.hero` must not introduce JS runtime errors, CSS specificity leaks, or mobile layout overflow.
  - **Acceptance Criteria**:
    - `node --check docs/app.js` and `scripts/validate-suite.ps1` pass with zero errors.
    - Desktop and mobile viewports render the framed hero `#problem` card with readable `<= 65ch` text columns, single-column stacking below the mobile breakpoint in `docs/styles.css`, and zero horizontal overflow.
- **`WEB-NFR-02` — Link, Clone Command & Anchor Consistency**
  - **Description**: Display rebranding must never break live GitHub links, install clone commands, or internal section navigation.
  - **Acceptance Criteria**:
    - Zero stale `#process` anchor references remain anywhere in `docs/`.
    - All GitHub repo links and `docs/install.js` clone/porting snippets still point to `kmbrady1a-prog/Gemini-Skills`.

---

## 5. Domain Knowledge, External Data Sources & References
- Not applicable — internal static GitHub Pages showcase restructuring (`docs/`).

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale |
| :--- | :--- | :--- |
| Discovery pace | Quick Outline | Focused 4-change showcase restructure with clear scope. |
| Brand scope & casing | `WorkFlow-Skills` (capital `F`) across all 3 pages (`index`, `security`, `install`) | Keeps visible site identity consistent across headers, `<title>`s, and footers while preserving working `Gemini-Skills` repo URLs. |
| Hero-to-Problem layout | Framed white card on hero blue gradient | Preserves the hero's visual framing while leading immediately with why structured workflows matter instead of duplicating the 4-stage workbench. |
| Workflow section & anchor | Keep lower 4-stage workbench, rename heading to `"workflow"`, switch ID to `#workflow` | Aligns navigation label, URL hash, and section heading while preserving interactive stage exploration. |
| Languages & regions | English-only | No localization or multi-region formatting required. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None

### Unconfirmed Assumptions
- None

### Pending Research
- None

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-17 | `v1.0` | Initial specification created via `/flow-discuss-design`. |
| 2026-12-17 | `v1.1` | Added `WEB-REQ-05` to update the top showcase website link text in `README.md` (line 4) from `Gemini-Skills` to `WorkFlow-Skills`. |
| 2026-12-17 | `v1.2` | Shipped Slice 1 (`WEB-REQ-01`..`05`) via `/flow-plan`; verified `node --check docs/app.js`, `validate-suite.ps1` (40/40 mapped), save guard, and checkpoint `83c2685`. |
