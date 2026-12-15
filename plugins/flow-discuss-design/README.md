# Flow Discuss Design (`/flow-discuss-design`)

An Antigravity plugin for **collaborative software design and requirements discovery**. It sits upstream of `/flow-plan`, helping you work through a new application, a new feature, or an existing design problem before any application code is written.

*(Note: When you need to deeply trace how an existing feature, bug, or workflow operates in code and compare technical solution options, use the companion **`/flow-research-resolve`** skill.)*

## Key Capabilities

- **Automatic Context & Doc Discovery**: Detects greenfield folders, scans existing codebases for architectural alignment, maintains consistency across `docs/specs/`, and can import/upgrade legacy unstructured `.md` notes into numbered specs.
- **Plain-Language Facilitator + Technical Steward**: Asks ~2–4 clear, jargon-free questions per turn (with a context-gated pre-build sanity & error blast-radius check) while remaining neutral on product choices—and proactively supplies modern software engineering best practices and tech-stack recommendations under the hood.
- **Live Requirements Board**: Maintains a visible whiteboard artifact tracking Locked Requirements, Decisions, Parking Lot / Non-Goals, **Anti-Goals**, testable **Hard Boundaries & Confirmation Gates**, 3-line User Profile, Unconfirmed Assumptions (**Zero Silent Product Additions**), Open Questions, and Pending Research (with Mermaid diagrams and optional just-in-time visual mockups via `generative_ui` or Mermaid/ASCII fallbacks—zero `scratch/` code spikes).
- **User-Controlled Outside-World Research**: Flags when domain rules, calculations, external datasets/APIs, pricing, or licensing need research—letting you choose **Research Now** or **Come Back Later**.
- **Adaptive 2-Pace Discovery & Vertical Slices**: Offers **Quick Outline** (~2–3 turns) alongside **Deep Spec**, organizing requirements into `Now / Next / Later` slices (`[ ]`/`[x]` + Given/When/Then) with scope-triage discipline, compact inline **Key Entities & Rules**, and an active-slice 10-category ambiguity readiness scan.
- **Traceable, Evolvable Specs**: Exports to `docs/specs/<slug>-requirements.md` with immutable `REQ-*` / `NFR-*` IDs, verifiable Acceptance Criteria, preserved open items, and revision tracking ready to hand directly to `/flow-plan` (with built-in `/plan` reserved for ad-hoc housekeeping).

## Usage

Open any project folder in Antigravity (even an empty folder for a brand-new project) and invoke `/flow-discuss-design` or pick one of the starter prompts:

1. *Design a brand-new application from scratch*
2. *Design a new feature for this project*
3. *Work through a design problem or revise existing requirements*

## Repository Structure

```text
flow-discuss-design/
├── plugin.json                                     # Antigravity plugin manifest
├── README.md                                       # Plugin overview
├── assets/logo.svg                                 # Plugin icon
└── skills/
    └── flow-discuss-design/
        ├── SKILL.md                                # Core workflow instructions & guardrails
        └── references/
            ├── board-template.md                   # Live Requirements Board template
            └── spec-template.md                    # Exported specification template & ID rules
```
