# Requirements Specification: Simplified Flow Suite Cycle Graphic

## 1. Problem Statement, Goals & Non-Goals

### Problem Statement
First-time visitors landing on the `Gemini-Skills` repository, the `WorkFlow-Skills` GitHub Pages showcase, or shared slides/posts currently see dense multi-panel 4K reference flowcharts and text tables before getting a quick visual grasp of how the `/flow-*` skills fit together. We need a catchy, high-level circular visual showing how one stage flows cleanly into the next and loops back—readable in 3–5 seconds without dense technical clutter.

- **Who**: Developers, builders, and curious visitors encountering the `WorkFlow-Skills` / `/flow-*` suite on GitHub, the showcase website, or shared decks/posts.
- **What they already know / use**: Familiar with AI coding tools and GitHub READMEs/web docs; likely seeing the nine `/flow-*` slash commands for the first time.
- **What they care about most**: Understanding at a single glance what the Flow Suite cycle does and how the commands connect before exploring deeper reference charts or specs.

### Goals
- Deliver a memorable, stylized **modern 3D-lite / layered tech badge** circular graphic showing the 6-stop clockwise Flow Suite lifecycle, the central `Project Map` hub, and the 2 anytime helper side badges.
- Provide two matching high-resolution PNG deliverables: a **`1:1` core graphic** (`docs/flow-suite-cycle.png`) for the website hero and README welcome block, and a **`16:9` pure-visual landscape banner** (`docs/flow-suite-cycle-banner.png`) for slides, posts, and docs.
- Keep visual cohesion with the existing `WorkFlow-Skills` showcase palette (`docs/styles.css`) while ensuring crisp legibility in both light web themes and GitHub Dark Mode.

### Explicit Non-Goals / Deferred Scope
- Replacing or modifying the three existing detailed 4K reference flowcharts (`docs/ai-development-playbook-flowchart.png`, `docs/ai-development-playbook-flowchart-page2.png`, `docs/flow-skills-modes-flowchart.png`) or removing the existing Mermaid diagram in `README.md`.
- Adding the `16:9` banner as a tab inside the `#flowcharts` section on `docs/index.html`.
- Adding click/lightbox/scroll interactions to the `1:1` hero graphic on `docs/index.html`.
- Building a tiny `32px`/`64px` favicon or text-free square app icon variant.
- Interactive animated SVG hover/click segments or HTML/CSS `render-charts.ps1` template conversion.

### Anti-Goals
- Dense text walls, multi-sentence descriptions, or unreadable micro-labels inside the graphic.
- Misspelled or invented `/flow-*` command names (every command tag must match the exact repository plugin folder name).
- Dark-mode invisibility where transparent dark text or edges blend into GitHub's `#0D1117` dark background.
- Pushing the `docs/index.html` hero problem card off-balance or causing horizontal overflow on mobile viewports (`375px`).

### Hard Boundaries & Confirmation Gates
- **Never**: Overwrite or delete existing 4K charts (`docs/*.png`), break existing showcase navigation/sections, or introduce paid third-party asset/font dependencies.
- **Never without my yes**: Publish/push changes live or alter unrelated showcase copy/sections.

---

## 2. Architecture Context, Recommended Stack & Visual Flows

### Tech Stack & Platform Context
- **Target Platform(s)**: Static GitHub Pages showcase website (`docs/index.html`, `docs/styles.css`), GitHub Markdown (`README.md` in Light and Dark modes), and standalone shareable PNGs for slides/posts/docs.
- **Stack / Integration Context**:
  - Artwork generation via the built-in `image-generator` (Nano Banana) producing crisp high-resolution PNG files (`docs/flow-suite-cycle.png` and `docs/flow-suite-cycle-banner.png`), visually inspected letter-by-letter via `read_file` before integration.
  - Palette aligned directly with `docs/styles.css` tokens: clean light card surface (`#F8FAFC`), subtle slate border (`#CBD5E1` / `#E2E8F0`), deep slate ink (`#0F172A`), and stage accents (`#0369A1` Sky Blue, `#6D28D9` Violet, `#1D4ED8` Brand Blue, `#0F766E` Teal, `#4338CA` Indigo, `#B91C1C` Crimson).
  - Existing site validator: `scripts/validate-suite.ps1` (must remain green after implementation).
- **Languages & Regions**: No (English-only, matching the rest of the repository).

### Visual Cycle Blueprint
```mermaid
flowchart LR
    D["1. Design\n/flow-discuss-design"] --> SC["2. Spec Check\n/flow-spec-check"]
    SC --> P["3. Plan & Build\n/flow-plan"]
    P --> QA["4. Test & Ship\n/flow-qa"]
    QA --> R["5. Refactor\n/flow-refactor-audit"]
    R --> SEC["6. Security\n/flow-security-audit"]
    SEC --> D
    HUB(("Center Hub:\nProject Map\n/flow-project-map")) -.-> D
    HUB -.-> P
    HUB -.-> QA
    DBG["Side Badge: Debug\n/flow-debug"] -.-> HUB
    RES["Side Badge: Research\n/flow-research-resolve"] -.-> HUB
```

---

## 3. Functional Requirements, Key Entities & Vertical Slices

### Key Entities & Rules *(Compact Inline Constraints)*
| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Transition Rules |
| :--- | :--- | :--- | :--- |
| `RingStop` | `order: int (1..6)`, `label: string (req)`, `command: string (req)`, `accentHex: string (req)`, `iconTheme: string (req)` | Fixed 6 stops: `Design` (`/flow-discuss-design`), `Spec Check` (`/flow-spec-check`), `Plan & Build` (`/flow-plan`), `Test & Ship` (`/flow-qa`), `Refactor` (`/flow-refactor-audit`), `Security` (`/flow-security-audit`) | Clockwise `1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 1` |
| `CenterHub` | `label: string (req)`, `command: string (req)` | Fixed: `Project Map` (`/flow-project-map`) | Central anchor visually connecting the ring |
| `AnytimeBadge` | `label: string (req)`, `command: string (req)`, `placement: enum (req)` | Fixed 2 side badges: `Debug` (`/flow-debug`), `Research` (`/flow-research-resolve`); `placement: outer-side` | Non-blocking side callouts usable at any stop |
| `GraphicAsset` | `filePath: string (req)`, `aspectRatio: enum (req)`, `placementTargets: string[] (req)` | `docs/flow-suite-cycle.png` (`1:1`), `docs/flow-suite-cycle-banner.png` (`16:9`) | `generated -> visually_verified -> integrated` |

### Iterative Vertical Slices (`Now / Next / Later`)
- **`Now (Slice 1 — MVP)`**:
  - [x] **`CYC-REQ-01` — Core `1:1` Stylized Cycle Graphic (`docs/flow-suite-cycle.png`)**: Generate a high-resolution `1:1` modern 3D-lite / layered tech badge graphic depicting the 6-stop clockwise Flow Suite ring (`Design` / `/flow-discuss-design`, `Spec Check` / `/flow-spec-check`, `Plan & Build` / `/flow-plan`, `Test & Ship` / `/flow-qa`, `Refactor` / `/flow-refactor-audit`, `Security` / `/flow-security-audit`), smooth directional clockwise arrows looping from `Security` back to `Design`, the central `Project Map` (`/flow-project-map`) hub, and two small outer side badges (`Debug` / `/flow-debug` and `Research` / `/flow-research-resolve`) on a clean light `#F8FAFC` rounded card background using the showcase color palette. *(automated checks + user visual confirmation)*
    - **Given** a viewer opens `docs/flow-suite-cycle.png`, **When** they inspect all ring stops, arrows, center hub, and side badges, **Then** every stop label and all nine `/flow-*` slash commands are spelled 100% accurately, arranged in exact clockwise order `1 -> 6 -> 1`, visually distinct with clean mini-icons, and free of garbled text or visual artifacts.
  - [x] **`CYC-REQ-02` — Standalone `16:9` Pure-Visual Landscape Banner (`docs/flow-suite-cycle-banner.png`)**: Generate a matching `16:9` landscape PNG featuring the same stylized circular graphic cleanly centered as a pure visual with generous light `#F8FAFC` margins and zero extra banner title or tagline text so users can drop it directly into slides, posts, or docs. *(automated checks + user visual confirmation)*
    - **Given** a user embeds `docs/flow-suite-cycle-banner.png` in a presentation slide or social post, **When** viewed at full width, **Then** the image is `16:9`, matches the exact visual language, colors, and verified spelling of `docs/flow-suite-cycle.png`, and contains no extra marketing headline or tagline outside the cycle graphic itself.
  - [x] **`CYC-REQ-03` — Website Hero Placement (`docs/index.html` & `docs/styles.css`)**: Display `docs/flow-suite-cycle.png` as a plain static graphic (no click/lightbox/scroll action) alongside the hero headline, lead paragraph, and CTA button at the top of `docs/index.html` (side-by-side two-column layout on desktop, cleanly stacked single-column layout on mobile above `.hero-problem-card`). *(automated checks + user visual confirmation)*
    - **Given** a visitor loads `docs/index.html` on desktop (`>= 1024px`) and mobile (`375px`), **When** the hero section renders, **Then** the `1:1` graphic sits cleanly beside the hero copy on desktop, stacks without clipping or horizontal overflow on mobile, has descriptive `alt` text, triggers no click handler, and leaves `.hero-problem-card` and `#flowcharts` intact.
  - [x] **`CYC-REQ-04` — README Top Welcome Placement & Banner Link (`README.md`)**: Embed `docs/flow-suite-cycle.png` directly inside the top centered welcome block of `README.md` (immediately visible on repo load, sized cleanly so it fits comfortably above the fold alongside the website link), and add a direct link to the standalone `16:9` banner (`docs/flow-suite-cycle-banner.png`) in the reference diagrams list without removing the existing Mermaid diagram or 4K chart links. *(automated checks + user visual confirmation)*
    - **Given** a visitor opens `README.md` on GitHub in either Light Mode or Dark Mode, **When** the top welcome block loads, **Then** `docs/flow-suite-cycle.png` renders immediately with clean framing and legible labels, and the reference list links directly to `docs/flow-suite-cycle-banner.png`.
  - [x] **`CYC-REQ-05` — Project Map & Hygiene Sync (`docs/PROJECT_MAP.md`)**: Register the new spec (`docs/specs/flow-suite-cycle-graphic-requirements.md`) and new visual assets (`docs/flow-suite-cycle.png`, `docs/flow-suite-cycle-banner.png`) in `docs/PROJECT_MAP.md` Smart Doc Index while keeping all paths case-exact and staying under the ~200-line map cap.
    - **Given** implementation of Slice 1 is complete, **When** `powershell -ExecutionPolicy Bypass -File .\scripts\validate-suite.ps1` is run, **Then** all checks pass with zero broken path or line-cap errors.
- **`Next (Slice 2)`**:
  - None currently planned (entire requested scope fits cleanly in Slice 1).
- **`Later`**:
  - Optional future text-free favicon/square icon or interactive SVG web version if requested later.

---

## 4. Non-Functional & Engineering Best-Practice Requirements

- **`CYC-NFR-01` — Visual Spelling & Command-Name Verification Gate**
  - **Description**: AI-generated artwork can occasionally distort monospace slash commands or hyphens. Every generated PNG must be visually inspected letter-by-letter using `read_file` before committing or wiring into HTML/Markdown.
  - **Acceptance Criteria**:
    - Both `docs/flow-suite-cycle.png` and `docs/flow-suite-cycle-banner.png` are visually verified with zero typos across all 6 stop titles, center hub title, 2 side-badge titles, and all 9 exact `/flow-*` slash command names.
- **`CYC-NFR-02` — Light & GitHub Dark Mode Contrast Safety (WCAG AA)**
  - **Description**: GitHub renders README PNGs over `#0D1117` in Dark Mode. Using a solid, cleanly framed `#F8FAFC` light rounded card background with subtle edge contrast prevents dark text or soft shadows from disappearing on dark backgrounds.
  - **Acceptance Criteria**:
    - All text labels achieve clear high contrast (`>= 4.5:1`) against their pill/card surfaces, and the graphic remains crisp and visually bounded on both white (`#FFFFFF`) and dark (`#0D1117`) preview backdrops.
- **`CYC-NFR-03` — Accessibility & Fast Web Delivery**
  - **Description**: Provide meaningful screen-reader `alt` text describing the 6-step loop, center hub, and 2 helpers, plus explicit `width`/`height` attributes (or CSS aspect-ratio reservation) to prevent cumulative layout shift (CLS) on `docs/index.html`.
  - **Acceptance Criteria**:
    - `<img>` tags in `docs/index.html` and `README.md` include concise descriptive `alt` text; `docs/index.html` reserves layout height cleanly and renders with zero console errors or broken images.
- **`CYC-NFR-04` — Zero Regression on Existing Showcase & Charts**
  - **Description**: Preserve all existing sections, tabs, lightbox behavior for the 3 existing 4K flowcharts, and shared CSS tokens in `docs/styles.css`.
  - **Acceptance Criteria**:
    - `#flowcharts` continues to display only the 3 existing detailed 4K charts; `scripts/validate-suite.ps1` exits `0`.

---

## 5. Domain Knowledge, External Data Sources & References
- Not applicable (internal visual design and documentation assets for the `Gemini-Skills` repository).

---

## 6. Decision Rationale Log

| Decision Area | Chosen Approach | Rationale |
| :--- | :--- | :--- |
| Discovery pace | Quick Outline | Focused visual asset + placement task; resolved cleanly without unneeded bureaucracy. |
| Ring granularity | 6-stop clockwise loop (1 lifecycle skill per stop) | Gives Refactor and Security clear equal visibility while staying simple enough to scan in seconds. |
| Support skills placement | `Project Map` in center hub; `Debug` & `Research` as 2 small side badges | Accurately reflects that Project Map anchors every step while Debug and Research are anytime side exits. |
| Visual style & palette | Modern 3D-lite / layered tech badge matching showcase palette on light `#F8FAFC` card | Catchy and polished for first-time viewers while staying cohesive with `docs/styles.css` and safe in GitHub Dark Mode. |
| Production pipeline | AI-generated artwork (`image-generator`) with strict visual spelling check | Delivers richer 3D-lite illustrated icons and depth than pure CSS/SVG templates; visual check mitigates text typos. |
| Asset formats | Both `1:1` core graphic (`docs/flow-suite-cycle.png`) and `16:9` pure-visual banner (`docs/flow-suite-cycle-banner.png`) | `1:1` fits cleanly beside hero copy and in README welcome block; pure-visual `16:9` drops cleanly into slides/posts without clashing titles. |
| Website hero interaction | Plain static graphic (no click action) | Keeps the hero visual simple and distraction-free; deep inspection stays in `#flowcharts`. |
| `#flowcharts` section | Unchanged (3 existing deep 4K charts only); `16:9` banner linked from `README.md` | Keeps the new graphic focused as the high-level visual hook rather than duplicating deep-chart tabs. |

---

## 7. Open Questions, Unconfirmed Assumptions & Pending Research

### Open Questions
- None.

### Unconfirmed Assumptions
- None.

### Pending Research
- None.

---

## 8. Revision History

| Date | Version | Summary |
| :--- | :--- | :--- |
| 2026-12-17 | `v1.0` | Initial specification created via `/flow-discuss-design`. |
| 2026-12-17 | `v1.1` | Shipped Slice 1 (`CYC-REQ-01`..`05`) via `/flow-plan`; verified `1:1`/`16:9` dimensions, letter-by-letter spelling, JS/parity checks, desktop (`1280x900`) & `< 900px` (`520x960`) previews, and `validate-suite.ps1` (`0` Slice 1 issues; `1` pre-existing unmapped `docs/specs/deep-dive-series-requirements.md`, so git commit withheld). |