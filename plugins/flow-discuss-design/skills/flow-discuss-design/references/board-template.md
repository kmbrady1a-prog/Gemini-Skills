# Live Requirements Board Template & Guidelines

Maintain a single user-facing artifact named `requirements-board.md` (or `<slug>-requirements-board.md`) inside the conversation's `<appDataDir>/brain/<conversation-id>/` artifact directory (`UserFacing: true`, `RequestFeedback: false` during ongoing discussion turns).

Update the Board whenever decisions are made, assumptions are surfaced, or external research is completed/deferred so the user always sees a live shared whiteboard.

## Template Structure

```markdown
# Requirements Board: <App or Feature Title>

> [!NOTE]
> **Mode**: <Greenfield App | New Feature in Existing Repo | Spec Revision (`docs/specs/...`) | Legacy Doc Import (`<source>`)>
> **Pace**: <Quick Outline (~2–3 turns) | Deep Spec>
> **Status**: In Discovery — *No application code will be modified during `/flow-discuss-design`.*

---

## 1. Problem Framing & Scope
- **Core Problem / Goal**: <Plain-language summary of what we are solving and why>
- **Target Users / Actors**: <Who interacts with this and their roles>
- **Parking Lot / Explicit Non-Goals**:
  - <Out-of-scope or deferred v2 item>

---

## 2. Visual Flow / Domain Model *(Include when helpful)*
```mermaid
flowchart LR
    A["User Action"] --> B["System Step"] --> C["Outcome"]
```
*(Use only supported Mermaid diagram types: `flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`, `erDiagram`, `xychart-beta`. Quote labels containing parentheses or special characters.)*

---

## 3. Recommended Tech Stack & Engineering Best Practices
- **Platform / Tech Stack Direction**: <Plain-English stack recommendation or existing repo stack summary, explaining *why* it fits>
- **Stewarded Best Practices** *(Proactively supplied)*:
  - **[Best Practice]** <Requirement summary> — *Why: <One-sentence plain-English reason, e.g. security, offline safety, accessibility, data integrity>*

---

## 4. Locked Requirements & Vertical Slices (`Now / Next / Later`)
*(Use `REQ-01` / `NFR-01` for single-spec projects, or `<PREFIX>-REQ-01` when multiple specs exist in `docs/specs/`. Never renumber locked IDs when revising an existing spec.)*

### Key Entities & Rules *(Compact Inline Constraints)*
| Entity | Fields, Types & Nullability | Max Lengths / Enums | State Rules |
| :--- | :--- | :--- | :--- |
| `<Entity>` | `<field: type (required/nullable)>` | `<max N / enum [...]>` | `<Draft -> Active>` |

### Functional Requirements (`Now` / `Next` / `Later`)
- **`[Now — Slice 1]` `REQ-01` — <Short Title>**: <Clear description>
  - *Acceptance Criteria*: `<Given / When / Then or verifiable condition(s)>`

### Non-Functional & Quality Requirements
- **`NFR-01` — <Short Title>**: <Clear description + plain-English rationale>

---

## 5. Domain Knowledge, External Data & Cost Notes *(Include when applicable)*
- **Data Sources / APIs Considered**: <Name, URL, free vs. paid pricing, rate limits, licensing/attribution terms>
- **Domain Rules / Calculations**: <Verified formulas, conversions, or regulatory rules with source citations>

---

## 6. Decision Rationale Log
| Topic | Chosen Option | Why Chosen |
| :--- | :--- | :--- |
| <Area> | <Choice> | <Plain-language trade-off rationale> |

---

## 7. Open & Deferred Items *(Still to Resolve or Preserve on Export)*

### Open Questions
- [ ] <Plain-language question waiting to be discussed>

### Unconfirmed Assumptions
- [ ] <Assumption inferred from context or legacy doc, awaiting user confirmation>

### Pending Research *(Deferred by User)*
- [ ] <External domain, API, pricing, or licensing topic parked as "Come back later">
```

## Board Maintenance Rules
1. **Do not re-summarize the full Board in chat** after updating it—briefly note what moved on the Board, give full plain-language context/trade-offs + a concise mirrored summary of your questions in chat, and pair it with 1–4 clickable `ask_question` cards (falling back to plain text only for truly open-ended prompts with no sensible preset options).
2. **Keep language accessible**: Write entries so a non-programmer immediately understands what is locked in and why each engineering best practice is included.
3. **Preserve everything**: Never delete items silently; move deferred features to **Parking Lot / Explicit Non-Goals**, parked lookups to **Pending Research**, and superseded requirements (during revisions) to *Deprecated / Superseded*.
